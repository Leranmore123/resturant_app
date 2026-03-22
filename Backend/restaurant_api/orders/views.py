from django.shortcuts import render

# Create your views here.
from rest_framework import viewsets, status, permissions
from rest_framework.decorators import action
from rest_framework.response import Response
from django.shortcuts import get_object_or_404
from .models import Order, OrderStatusHistory
from .serializers import OrderSerializer, CreateOrderSerializer, OrderStatusHistorySerializer

class OrderViewSet(viewsets.ModelViewSet):
    """ઓર્ડર વ્યૂસેટ"""
    permission_classes = [permissions.IsAuthenticated]
    
    def get_queryset(self):
        """યુઝરના ઓર્ડર જ બતાવો"""
        return Order.objects.filter(user=self.request.user)
    
    def get_serializer_class(self):
        if self.action == 'create':
            return CreateOrderSerializer
        return OrderSerializer
    
    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data, context={'request': request})
        if serializer.is_valid():
            order = serializer.save()
            return Response({
                'success': True,
                'message': 'Order placed successfully',
                'order': OrderSerializer(order).data
            }, status=status.HTTP_201_CREATED)
        return Response({
            'success': False,
            'errors': serializer.errors
        }, status=status.HTTP_400_BAD_REQUEST)
    
    @action(detail=True, methods=['post'])
    def cancel(self, request, pk=None):
        """ઓર્ડર કેન્સલ કરો"""
        order = self.get_object()
        
        if order.order_status in ['pending', 'confirmed']:
            order.order_status = 'cancelled'
            order.save()
            
            OrderStatusHistory.objects.create(
                order=order,
                status='cancelled',
                notes='Order cancelled by customer'
            )
            
            return Response({
                'success': True,
                'message': 'Order cancelled successfully'
            })
        else:
            return Response({
                'success': False,
                'message': 'Order cannot be cancelled at this stage'
            }, status=status.HTTP_400_BAD_REQUEST)
    
    @action(detail=True, methods=['get'])
    def track(self, request, pk=None):
        """ઓર્ડર ટ્રેક કરો"""
        order = self.get_object()
        history = order.status_history.all()
        
        return Response({
            'order_number': order.order_number,
            'status': order.order_status,
            'estimated_delivery': order.estimated_delivery_time,
            'history': OrderStatusHistorySerializer(history, many=True).data
        })
    
    @action(detail=False, methods=['get'])
    def active(self, request):
        """એક્ટિવ ઓર્ડર્સ મેળવો"""
        orders = self.get_queryset().filter(
            order_status__in=['pending', 'confirmed', 'preparing', 'ready', 'out_for_delivery']
        )
        serializer = self.get_serializer(orders, many=True)
        return Response(serializer.data)
    
    @action(detail=False, methods=['get'])
    def history(self, request):
        """ઓર્ડર હિસ્ટ્રી મેળવો"""
        orders = self.get_queryset().filter(
            order_status__in=['delivered', 'cancelled']
        )
        serializer = self.get_serializer(orders, many=True)
        return Response(serializer.data)