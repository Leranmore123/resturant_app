from rest_framework import viewsets, status, permissions
from rest_framework.decorators import action, api_view, permission_classes
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated, IsAdminUser, AllowAny
from django.db.models import Q, Sum, Count
from django.utils import timezone
from datetime import datetime, timedelta
import json
import qrcode
from io import BytesIO
import base64
from decimal import Decimal

from .models import Table, TableOrder, TableOrderItem
from .serializers import (
    TableSerializer, TableOrderListSerializer, TableOrderDetailSerializer,
    CreateTableOrderSerializer, UpdateOrderStatusSerializer, QRPaymentSerializer,
    SplitPaymentSerializer, TableStatusUpdateSerializer, QRScanSerializer
)
from api.models import MenuItem

class TableViewSet(viewsets.ModelViewSet):
    """ટેબલ મેનેજમેન્ટ વ્યૂસેટ"""
    queryset = Table.objects.all()
    serializer_class = TableSerializer
    permission_classes = [AllowAny]  # ટેમ્પરરી - ડેવલપમેન્ટ માટે
    
    def get_permissions(self):
        if self.action in ['create', 'update', 'partial_update', 'destroy']:
            self.permission_classes = [IsAdminUser]
        elif self.action in ['list', 'retrieve']:
            self.permission_classes = [AllowAny]
        return super().get_permissions()
    
    @action(detail=True, methods=['get'])
    def orders(self, request, pk=None):
        """ટેબલના બધા ઓર્ડર મેળવો"""
        table = self.get_object()
        orders = table.orders.all().order_by('-created_at')
        serializer = TableOrderListSerializer(orders, many=True)
        return Response(serializer.data)
    
    @action(detail=True, methods=['get'], url_path='active-order')
    def active_order(self, request, pk=None):
        """ટેબલનો એક્ટિવ ઓર્ડર મેળવો"""
        try:
            table = self.get_object()
            
            active_order = table.orders.filter(
                order_status__in=['pending', 'cooking', 'ready']
            ).first()
            
            if active_order:
                serializer = TableOrderDetailSerializer(active_order)
                return Response(serializer.data)
            return Response({'message': 'No active order'}, status=status.HTTP_404_NOT_FOUND)
        except Exception as e:
            return Response({'error': str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)
    
    @action(detail=True, methods=['post'])
    def create_order(self, request, pk=None):
        """ટેબલ માટે નવો ઓર્ડર બનાવો"""
        try:
            table = self.get_object()
            
            print("=" * 60)
            print("CREATE ORDER REQUEST")
            print("Table ID:", pk)
            print("Request data:", request.data)
            print("Request data type:", type(request.data))
            print("=" * 60)
            
            # Check table status
            if table.status not in ['available', 'occupied']:
                return Response({
                    'success': False,
                    'error': f'Table is {table.status}. Cannot place order.'
                }, status=status.HTTP_400_BAD_REQUEST)
            
            # Check active order
            active_order = TableOrder.objects.filter(
                table=table,
                order_status__in=['pending', 'cooking', 'ready']
            ).exists()
            
            if active_order:
                return Response({
                    'success': False,
                    'error': 'Table already has an active order'
                }, status=status.HTTP_400_BAD_REQUEST)
            
            # Validate items
            items = request.data.get('items', [])
            if not items:
                return Response({
                    'success': False,
                    'error': 'No items in order'
                }, status=status.HTTP_400_BAD_REQUEST)
            
            # Print items details
            for i, item in enumerate(items):
                print(f"Item {i}: {item}")
                print(f"  menu_item_id: {item.get('menu_item_id')}, type: {type(item.get('menu_item_id'))}")
                print(f"  quantity: {item.get('quantity')}, type: {type(item.get('quantity'))}")
            
            # Create order
            serializer = CreateTableOrderSerializer(
                data=request.data,
                context={'table': table, 'request': request}
            )
            
            if serializer.is_valid():
                order = serializer.save()
                table.status = 'occupied'
                table.save()
                
                return Response({
                    'success': True,
                    'message': 'Order created successfully',
                    'order_id': order.id,
                    'order_number': order.order_number
                }, status=status.HTTP_201_CREATED)
            else:
                print("Serializer errors:", serializer.errors)
                return Response({
                    'success': False,
                    'errors': serializer.errors
                }, status=status.HTTP_400_BAD_REQUEST)
        
        except Exception as e:
            print("Create order error:", str(e))
            import traceback
            traceback.print_exc()
            return Response({
                'success': False,
                'error': str(e)
            }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)
    
    @action(detail=True, methods=['post'])
    def update_status(self, request, pk=None):
        """ટેબલ સ્ટેટસ અપડેટ કરો"""
        table = self.get_object()
        status_value = request.data.get('status')
        
        if status_value in ['available', 'occupied', 'reserved', 'cleaning']:
            table.status = status_value
            table.save()
            return Response({
                'success': True,
                'message': f'Table status updated to {status_value}',
                'status': table.status
            })
        
        return Response({
            'success': False,
            'error': 'Invalid status'
        }, status=status.HTTP_400_BAD_REQUEST)
    
    @action(detail=True, methods=['get'])
    def generate_qr(self, request, pk=None):
        """ટેબલ માટે QR કોડ જનરેટ કરો"""
        table = self.get_object()
        
        qr = qrcode.QRCode(
            version=1,
            box_size=10,
            border=5,
        )
        qr.add_data(f'table://{table.table_number}')
        qr.make(fit=True)
        
        img = qr.make_image(fill_color="black", back_color="white")
        
        buffer = BytesIO()
        img.save(buffer, format='PNG')
        img_str = base64.b64encode(buffer.getvalue()).decode()
        
        return Response({
            'qr_code': f'data:image/png;base64,{img_str}',
            'table_number': table.table_number
        })
    
    @action(detail=True, methods=['post'])
    def reset_table(self, request, pk=None):
        """ટેબલ રીસેટ કરો - ફક્ત એડમિન માટે"""
        if not request.user.is_staff:
            return Response({'error': 'Permission denied'}, status=status.HTTP_403_FORBIDDEN)
        
        table = self.get_object()
        
        # બધા એક્ટિવ ઓર્ડર કેન્સલ કરો
        active_orders = TableOrder.objects.filter(
            table=table,
            order_status__in=['pending', 'cooking', 'ready']
        )
        
        count = active_orders.count()
        active_orders.update(order_status='cancelled')
        
        # ટેબલ સ્ટેટસ અપડેટ કરો
        table.status = 'available'
        table.save()
        
        return Response({
            'success': True,
            'message': f'Table reset. {count} active order(s) cancelled.',
            'table_status': table.status
        })

class TableOrderViewSet(viewsets.ModelViewSet):
    """ટેબલ ઓર્ડર મેનેજમેન્ટ વ્યૂસેટ"""
    queryset = TableOrder.objects.all()
    permission_classes = [IsAuthenticated]
    
    def get_serializer_class(self):
        if self.action == 'retrieve':
            return TableOrderDetailSerializer
        return TableOrderListSerializer
    
    def get_queryset(self):
        """યુઝરના પરમિશન પ્રમાણે ઓર્ડર ફિલ્ટર કરો"""
        user = self.request.user
        
        if user.is_staff:
            return TableOrder.objects.all()
        elif hasattr(user, 'role') and user.role == 'waiter':
            return TableOrder.objects.filter(waiter=user)
        else:
            return TableOrder.objects.none()
    
    @action(detail=True, methods=['post'])
    def update_status(self, request, pk=None):
        """ઓર્ડર સ્ટેટસ અપડેટ કરો"""
        order = self.get_object()
        serializer = UpdateOrderStatusSerializer(data=request.data)
        
        if serializer.is_valid():
            old_status = order.order_status
            new_status = serializer.validated_data['status']
            
            order.order_status = new_status
            order.save()
            
            # કિચન ડિસ્પ્લે અપડેટ કરો
            try:
                from kitchen.models import KitchenDisplay
                kitchen_display, created = KitchenDisplay.objects.get_or_create(order=order)
                
                if new_status == 'cooking' and old_status != 'cooking':
                    kitchen_display.start_time = timezone.now()
                elif new_status == 'ready':
                    kitchen_display.completion_time = timezone.now()
                elif new_status == 'served':
                    table = order.table
                    table.status = 'cleaning'
                    table.save()
                
                kitchen_display.save()
            except ImportError:
                pass
            
            return Response({
                'success': True,
                'message': f'Order status updated to {new_status}',
                'order_id': order.id,
                'status': new_status
            })
        
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
    
    @action(detail=True, methods=['post'])
    def cancel(self, request, pk=None):
        """ઓર્ડર કેન્સલ કરો"""
        order = self.get_object()
        
        if order.order_status in ['pending']:
            order.order_status = 'cancelled'
            order.save()
            
            # ટેબલ ખાલી કરો
            table = order.table
            table.status = 'available'
            table.save()
            
            return Response({
                'success': True,
                'message': 'Order cancelled successfully'
            })
        else:
            return Response({
                'error': 'Order cannot be cancelled at this stage'
            }, status=status.HTTP_400_BAD_REQUEST)
    
    @action(detail=False, methods=['get'])
    def active(self, request):
        """એક્ટિવ ઓર્ડર મેળવો"""
        orders = TableOrder.objects.filter(
            order_status__in=['pending', 'cooking', 'ready']
        )
        serializer = self.get_serializer(orders, many=True)
        return Response(serializer.data)

@api_view(['POST'])
@permission_classes([AllowAny])
def scan_qr(request):
    """QR કોડ સ્કેન કરો અને ટેબલ માહિતી મેળવો"""
    serializer = QRScanSerializer(data=request.data)
    
    if serializer.is_valid():
        qr_data = serializer.validated_data['qr_data']
        table_number = qr_data.replace('table://', '')
        
        try:
            table = Table.objects.get(table_number=table_number)
            
            return Response({
                'success': True,
                'table_id': table.id,
                'table_number': table.table_number,
                'capacity': table.capacity,
                'location': table.location,
                'status': table.status
            })
        except Table.DoesNotExist:
            return Response({
                'success': False,
                'error': 'Table not found'
            }, status=status.HTTP_404_NOT_FOUND)
    
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

@api_view(['GET'])
@permission_classes([IsAdminUser])
def table_summary(request):
    """ટેબલ સારાંશ મેળવો (એડમિન માટે)"""
    if not request.user.is_staff:
        return Response({'error': 'Permission denied'}, status=status.HTTP_403_FORBIDDEN)
    
    today = timezone.now().date()
    
    summary = {
        'total_tables': Table.objects.count(),
        'available_tables': Table.objects.filter(status='available').count(),
        'occupied_tables': Table.objects.filter(status='occupied').count(),
        'reserved_tables': Table.objects.filter(status='reserved').count(),
        'cleaning_tables': Table.objects.filter(status='cleaning').count(),
        'today_orders': TableOrder.objects.filter(created_at__date=today).count(),
        'today_revenue': TableOrder.objects.filter(
            created_at__date=today,
            payment_status='completed'
        ).aggregate(Sum('grand_total'))['grand_total__sum'] or 0,
    }
    
    return Response(summary)

@api_view(['GET'])
@permission_classes([IsAdminUser])
def table_performance(request):
    """ટેબલ પર્ફોર્મન્સ રિપોર્ટ (એડમિન માટે)"""
    if not request.user.is_staff:
        return Response({'error': 'Permission denied'}, status=status.HTTP_403_FORBIDDEN)
    
    tables_data = []
    for table in Table.objects.all():
        orders = TableOrder.objects.filter(table=table)
        total_orders = orders.count()
        completed_orders = orders.filter(order_status='served').count()
        total_revenue = orders.filter(
            payment_status='completed'
        ).aggregate(Sum('grand_total'))['grand_total__sum'] or 0
        
        tables_data.append({
            'table_number': table.table_number,
            'capacity': table.capacity,
            'total_orders': total_orders,
            'completed_orders': completed_orders,
            'total_revenue': total_revenue,
            'utilization': (completed_orders / total_orders * 100) if total_orders > 0 else 0
        })
    
    return Response(tables_data)