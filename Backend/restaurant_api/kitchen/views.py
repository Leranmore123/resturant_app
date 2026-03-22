from django.shortcuts import render

# Create your views here.
from rest_framework import viewsets, status, permissions
from rest_framework.decorators import action, api_view, permission_classes
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated, IsAdminUser
from django.db.models import Count, Sum, Avg
from django.utils import timezone
from datetime import timedelta
from .models import KitchenDisplay, InventoryItem, InventoryTransaction
from tables.models import TableOrder
from .serializers import (
    KitchenDisplaySerializer, KitchenOrderSerializer, UpdateKitchenOrderStatusSerializer,
    KitchenStatsSerializer, InventoryItemSerializer, InventoryTransactionSerializer,
    UpdateInventorySerializer, DailySummarySerializer
)

class KitchenViewSet(viewsets.ViewSet):
    """કિચન ડેશબોર્ડ માટે વ્યૂસેટ"""
    permission_classes = [IsAuthenticated]
    
    def get_queryset(self):
        return TableOrder.objects.all()
    
    @action(detail=False, methods=['get'])
    def orders(self, request):
        """લાઇવ કિચન ઓર્ડર મેળવો"""
        orders = TableOrder.objects.filter(
            order_status__in=['pending', 'cooking', 'ready']
        ).order_by('created_at')
        
        # કિચન ડિસ્પ્લે અપડેટ કરો
        for order in orders:
            kitchen_display, created = KitchenDisplay.objects.get_or_create(order=order)
            if created:
                kitchen_display.estimated_time = 15  # Default time
                kitchen_display.save()
        
        serializer = KitchenOrderSerializer(orders, many=True)
        return Response(serializer.data)
    
    @action(detail=False, methods=['get'])
    def stats(self, request):
        """કિચન સ્ટેટ્સ મેળવો"""
        today = timezone.now().date()
        today_orders = TableOrder.objects.filter(created_at__date=today)
        
        stats = {
            'pending_orders': TableOrder.objects.filter(order_status='pending').count(),
            'cooking_orders': TableOrder.objects.filter(order_status='cooking').count(),
            'ready_orders': TableOrder.objects.filter(order_status='ready').count(),
            'total_today': today_orders.count(),
            'avg_cooking_time': self.calculate_avg_cooking_time(),
        }
        
        serializer = KitchenStatsSerializer(stats)
        return Response(serializer.data)
    
    def calculate_avg_cooking_time(self):
        """સરેરાશ રસોઈ સમય ગણો"""
        completed = KitchenDisplay.objects.exclude(completion_time__isnull=True)
        if completed.exists():
            total_time = sum(
                (display.completion_time - display.start_time).total_seconds() / 60
                for display in completed if display.start_time
            )
            return total_time / completed.count()
        return 0
    
    @action(detail=True, methods=['post'])
    def update_status(self, request, pk=None):
        """ઓર્ડર સ્ટેટસ અપડેટ કરો"""
        try:
            order = TableOrder.objects.get(pk=pk)
        except TableOrder.DoesNotExist:
            return Response({'error': 'Order not found'}, status=status.HTTP_404_NOT_FOUND)
        
        serializer = UpdateKitchenOrderStatusSerializer(data=request.data)
        if not serializer.is_valid():
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
        
        status_value = serializer.validated_data['status']
        old_status = order.order_status
        order.order_status = status_value
        order.save()
        
        # કિચન ડિસ્પ્લે અપડેટ કરો
        kitchen_display, created = KitchenDisplay.objects.get_or_create(order=order)
        
        if status_value == 'cooking' and old_status != 'cooking':
            kitchen_display.start_time = timezone.now()
        elif status_value == 'ready':
            kitchen_display.completion_time = timezone.now()
        
        kitchen_display.save()
        
        return Response({
            'success': True,
            'message': f'Order status updated to {status_value}',
            'order_id': order.id,
            'status': status_value
        })
    
    @action(detail=False, methods=['get'])
    def pending(self, request):
        """માત્ર પેન્ડિંગ ઓર્ડર મેળવો"""
        orders = TableOrder.objects.filter(order_status='pending').order_by('created_at')
        serializer = KitchenOrderSerializer(orders, many=True)
        return Response(serializer.data)
    
    @action(detail=False, methods=['get'])
    def cooking(self, request):
        """માત્ર કૂકિંગ ઓર્ડર મેળવો"""
        orders = TableOrder.objects.filter(order_status='cooking').order_by('created_at')
        serializer = KitchenOrderSerializer(orders, many=True)
        return Response(serializer.data)
    
    @action(detail=False, methods=['get'])
    def ready(self, request):
        """માત્ર રેડી ઓર્ડર મેળવો"""
        orders = TableOrder.objects.filter(order_status='ready').order_by('-created_at')
        serializer = KitchenOrderSerializer(orders, many=True)
        return Response(serializer.data)
    
    @action(detail=False, methods=['get'])
    def history(self, request):
        """આજના કમ્પ્લીટ થયેલા ઓર્ડર મેળવો"""
        today = timezone.now().date()
        orders = TableOrder.objects.filter(
            created_at__date=today,
            order_status='served'
        ).order_by('-created_at')
        serializer = KitchenOrderSerializer(orders, many=True)
        return Response(serializer.data)

class InventoryViewSet(viewsets.ModelViewSet):
    """ઇન્વેન્ટરી મેનેજમેન્ટ વ્યૂસેટ"""
    queryset = InventoryItem.objects.all()
    serializer_class = InventoryItemSerializer
    permission_classes = [IsAdminUser]
    
    @action(detail=True, methods=['post'])
    def update_stock(self, request, pk=None):
        """સ્ટોક અપડેટ કરો"""
        try:
            item = InventoryItem.objects.get(pk=pk)
        except InventoryItem.DoesNotExist:
            return Response({'error': 'Item not found'}, status=status.HTTP_404_NOT_FOUND)
        
        serializer = UpdateInventorySerializer(data=request.data)
        if not serializer.is_valid():
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
        
        data = serializer.validated_data
        quantity = data['quantity']
        action_type = data['type']
        notes = data.get('notes', '')
        
        # ઇન્વેન્ટરી અપડેટ કરો
        if action_type == 'add':
            item.current_quantity += quantity
        elif action_type == 'remove':
            if item.current_quantity < quantity:
                return Response({
                    'error': f'Insufficient stock. Available: {item.current_quantity} {item.unit}'
                }, status=status.HTTP_400_BAD_REQUEST)
            item.current_quantity -= quantity
        elif action_type == 'adjust':
            item.current_quantity = quantity
        
        item.save()
        
        # ટ્રાન્ઝેક્શન રેકોર્ડ કરો
        transaction = InventoryTransaction.objects.create(
            item=item,
            quantity=quantity,
            type=action_type,
            notes=notes
        )
        
        return Response({
            'success': True,
            'message': f'Stock updated successfully',
            'item': InventoryItemSerializer(item).data,
            'transaction': InventoryTransactionSerializer(transaction).data
        })
    
from django.db.models import F
from .models import InventoryItem

@api_view(['GET'])
@permission_classes([IsAdminUser])
def low_stock(request):
    """લો સ્ટોક આઇટમ્સ"""
    try:
        # F('min_quantity') નો ઉપયોગ કરો
        items = InventoryItem.objects.filter(current_quantity__lte=F('min_quantity'))
        data = []
        for item in items:
            data.append({
                'id': item.id,
                'name': item.name,
                'current_quantity': float(item.current_quantity),
                'min_quantity': float(item.min_quantity),
                'unit': item.unit,
                'shortage': float(item.min_quantity - item.current_quantity)
            })
        return Response(data)
    except Exception as e:
        print("Low stock error:", str(e))
        return Response({
            'error': str(e)
        }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)
    
    @action(detail=False, methods=['get'])
    def transactions(self, request):
        """બધી ઇન્વેન્ટરી ટ્રાન્ઝેક્શન મેળવો"""
        transactions = InventoryTransaction.objects.all().order_by('-created_at')[:50]
        serializer = InventoryTransactionSerializer(transactions, many=True)
        return Response(serializer.data)

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def kitchen_dashboard(request):
    """કિચન ડેશબોર્ડ માટે સંપૂર્ણ ડેટા"""
    orders = TableOrder.objects.filter(
        order_status__in=['pending', 'cooking', 'ready']
    ).order_by('created_at')
    
    # સ્ટેટ્સ
    today = timezone.now().date()
    today_orders = TableOrder.objects.filter(created_at__date=today)
    
    # અલગ અલગ સ્ટેટસવાળા ઓર્ડર
    pending_orders = orders.filter(order_status='pending')
    cooking_orders = orders.filter(order_status='cooking')
    ready_orders = orders.filter(order_status='ready')
    
    # લો સ્ટોક આઇટમ
    low_stock_items = InventoryItem.objects.filter(current_quantity__lte=models.F('min_quantity'))
    
    data = {
        'stats': {
            'pending': pending_orders.count(),
            'cooking': cooking_orders.count(),
            'ready': ready_orders.count(),
            'total_today': today_orders.count(),
        },
        'pending_orders': KitchenOrderSerializer(pending_orders, many=True).data,
        'cooking_orders': KitchenOrderSerializer(cooking_orders, many=True).data,
        'ready_orders': KitchenOrderSerializer(ready_orders, many=True).data,
        'low_stock': InventoryItemSerializer(low_stock_items, many=True).data,
    }
    
    return Response(data)

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def daily_summary(request):
    """દૈનિક સારાંશ મેળવો"""
    date_str = request.query_params.get('date')
    if date_str:
        try:
            date = timezone.datetime.strptime(date_str, '%Y-%m-%d').date()
        except ValueError:
            return Response({'error': 'Invalid date format. Use YYYY-MM-DD'}, 
                          status=status.HTTP_400_BAD_REQUEST)
    else:
        date = timezone.now().date()
    
    orders = TableOrder.objects.filter(created_at__date=date)
    
    # આઇટમ કાઉન્ટ
    items_prepared = {}
    for order in orders:
        for item in order.items.all():
            key = item.menu_item.name
            items_prepared[key] = items_prepared.get(key, 0) + item.quantity
    
    # સરેરાશ તૈયારી સમય
    completed = KitchenDisplay.objects.filter(
        order__created_at__date=date,
        completion_time__isnull=False,
        start_time__isnull=False
    )
    
    if completed.exists():
        avg_time = sum(
            (d.completion_time - d.start_time).total_seconds() / 60
            for d in completed
        ) / completed.count()
    else:
        avg_time = 0
    
    summary = {
        'date': date,
        'total_orders': orders.count(),
        'completed_orders': orders.filter(order_status='served').count(),
        'cancelled_orders': orders.filter(order_status='cancelled').count(),
        'avg_preparation_time': round(avg_time, 2),
        'items_prepared': items_prepared,
    }
    
    serializer = DailySummarySerializer(summary)
    return Response(serializer.data)




@api_view(['GET', 'POST'])
@permission_classes([IsAdminUser])
def inventory_management(request):
    """ઇન્વેન્ટરી મેનેજમેન્ટ"""
    try:
        if request.method == 'GET':
            items = InventoryItem.objects.all()
            data = []
            for item in items:
                data.append({
                    'id': item.id,
                    'name': item.name,
                    'quantity': float(item.quantity),
                    'unit': item.unit,
                    'min_quantity': float(item.min_quantity),
                    'current_quantity': float(item.current_quantity),
                    'is_low': item.current_quantity <= item.min_quantity,
                    'last_updated': item.last_updated,
                })
            return Response(data)
        
        elif request.method == 'POST':
            # નવી ઇન્વેન્ટરી આઇટમ ઉમેરો
            data = request.data
            
            item = InventoryItem.objects.create(
                name=data['name'],
                quantity=data['quantity'],
                unit=data['unit'],
                min_quantity=data['min_quantity'],
                current_quantity=data['quantity']
            )
            
            return Response({
                'success': True,
                'message': 'Inventory item created successfully',
                'id': item.id
            }, status=status.HTTP_201_CREATED)
    except Exception as e:
        print("Inventory management error:", str(e))
        return Response({
            'error': str(e)
        }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)    