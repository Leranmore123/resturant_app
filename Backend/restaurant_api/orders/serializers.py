from rest_framework import serializers
from .models import Order, OrderItem, OrderStatusHistory
from api.models import MenuItem  # આ લાઇન છે ખાતરી કરો
from api.serializers import MenuItemSerializer
from decimal import Decimal  # Decimal ઇમ્પોર્ટ કરો

# ... બાકીનો કોડ

class OrderItemSerializer(serializers.ModelSerializer):
    """ઓર્ડર આઇટમ સીરિયલાઇઝર"""
    menu_item_details = MenuItemSerializer(source='menu_item', read_only=True)
    
    class Meta:
        model = OrderItem
        fields = ['id', 'menu_item', 'menu_item_details', 'quantity', 'unit_price', 
                 'total_price', 'special_requests', 'selected_options']

class OrderStatusHistorySerializer(serializers.ModelSerializer):
    """ઓર્ડર સ્ટેટસ હિસ્ટ્રી સીરિયલાઇઝર"""
    class Meta:
        model = OrderStatusHistory
        fields = ['status', 'notes', 'created_at']

class OrderSerializer(serializers.ModelSerializer):
    """ઓર્ડર સીરિયલાઇઝર"""
    items = OrderItemSerializer(many=True, read_only=True)
    status_history = OrderStatusHistorySerializer(many=True, read_only=True)
    user_name = serializers.CharField(source='user.get_full_name', read_only=True)
    
    class Meta:
        model = Order
        fields = ['id', 'order_number', 'user', 'user_name', 'subtotal', 'tax_amount',
                 'delivery_charge', 'discount_amount', 'grand_total', 'order_status',
                 'payment_status', 'payment_method', 'delivery_address', 
                 'delivery_instructions', 'contact_phone', 'estimated_delivery_time',
                 'delivered_at', 'created_at', 'items', 'status_history']
        read_only_fields = ['order_number', 'created_at', 'user']

class CreateOrderSerializer(serializers.ModelSerializer):
    """ઓર્ડર બનાવવા માટેનું સીરિયલાઇઝર"""
    items = serializers.ListField(child=serializers.DictField(), write_only=True)
    
    class Meta:
        model = Order
        fields = ['delivery_address', 'delivery_instructions', 'contact_phone', 
                 'payment_method', 'items']
    
    def validate_items(self, value):
        """આઇટમ્સ વેલિડેટ કરો"""
        if not value:
            raise serializers.ValidationError("At least one item is required")
        
        for item in value:
            if not item.get('menu_item_id'):
                raise serializers.ValidationError("Menu item ID is required")
            if not item.get('quantity') or item.get('quantity') < 1:
                raise serializers.ValidationError("Valid quantity is required")
        
        return value
    
    def create(self, validated_data):
        items_data = validated_data.pop('items')
        user = self.context['request'].user
        
        # ઓર્ડર બનાવો
        order = Order.objects.create(
            user=user,
            **validated_data
        )
        
        # આઇટમ્સ ઉમેરો
        for item_data in items_data:
            menu_item_id = item_data.pop('menu_item_id')
            menu_item = MenuItem.objects.get(id=menu_item_id)  # હવે MenuItem ડિફાઇન થયેલ છે
            
            OrderItem.objects.create(
                order=order,
                menu_item=menu_item,
                unit_price=menu_item.price,
                **item_data
            )
        
        # ટોટલ કેલ્ક્યુલેટ કરો
        order.calculate_totals()
        
        # સ્ટેટસ હિસ્ટ્રી ઉમેરો
        OrderStatusHistory.objects.create(
            order=order,
            status='pending',
            notes='Order placed successfully'
        )
        
        return order