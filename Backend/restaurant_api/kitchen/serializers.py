from rest_framework import serializers
from .models import KitchenDisplay, InventoryItem, InventoryTransaction
from tables.models import TableOrder, TableOrderItem
from tables.serializers import TableOrderListSerializer, TableOrderItemSerializer

class KitchenDisplaySerializer(serializers.ModelSerializer):
    """કિચન ડિસ્પ્લે સીરિયલાઇઝર"""
    order_details = TableOrderListSerializer(source='order', read_only=True)
    items = serializers.SerializerMethodField()
    table_number = serializers.CharField(source='order.table.table_number', read_only=True)
    waiter_name = serializers.CharField(source='order.waiter.get_full_name', read_only=True)
    
    class Meta:
        model = KitchenDisplay
        fields = ['id', 'order', 'order_details', 'items', 'table_number', 'waiter_name',
                 'received_at', 'start_time', 'completion_time', 'estimated_time']
    
    def get_items(self, obj):
        """ઓર્ડરની બધી આઇટમ્સ મેળવો"""
        items = TableOrderItem.objects.filter(order=obj.order)
        return TableOrderItemSerializer(items, many=True).data

class KitchenOrderSerializer(serializers.ModelSerializer):
    """કિચન માટે ઓર્ડર સીરિયલાઇઝર (લાઇવ ટ્રેકિંગ માટે)"""
    table_number = serializers.CharField(source='table.table_number', read_only=True)
    items = TableOrderItemSerializer(source='items.all', many=True, read_only=True)
    time_elapsed = serializers.SerializerMethodField()
    
    class Meta:
        model = TableOrder
        fields = ['id', 'order_number', 'table_number', 'order_status', 'created_at',
                 'items', 'special_instructions', 'time_elapsed']
    
    def get_time_elapsed(self, obj):
        """ઓર્ડર થયાનો સમય ગણો"""
        from django.utils import timezone
        delta = timezone.now() - obj.created_at
        minutes = int(delta.total_seconds() / 60)
        return f"{minutes} min"

class UpdateKitchenOrderStatusSerializer(serializers.Serializer):
    """કિચન ઓર્ડર સ્ટેટસ અપડેટ કરવા માટેનું સીરિયલાઇઝર"""
    status = serializers.ChoiceField(choices=[
        ('pending', 'Pending'),
        ('cooking', 'Cooking'),
        ('ready', 'Ready'),
        ('cancelled', 'Cancelled'),
    ])
    
    def validate_status(self, value):
        valid_statuses = ['pending', 'cooking', 'ready', 'cancelled']
        if value not in valid_statuses:
            raise serializers.ValidationError(f"Invalid status. Choose from: {', '.join(valid_statuses)}")
        return value

class KitchenStatsSerializer(serializers.Serializer):
    """કિચન સ્ટેટ્સ સીરિયલાઇઝર"""
    pending_orders = serializers.IntegerField()
    cooking_orders = serializers.IntegerField()
    ready_orders = serializers.IntegerField()
    total_today = serializers.IntegerField()
    avg_cooking_time = serializers.FloatField()

class InventoryItemSerializer(serializers.ModelSerializer):
    """ઇન્વેન્ટરી આઇટમ સીરિયલાઇઝર"""
    is_low = serializers.SerializerMethodField()
    
    class Meta:
        model = InventoryItem
        fields = ['id', 'name', 'quantity', 'unit', 'min_quantity', 'current_quantity', 
                 'last_updated', 'is_low']
        read_only_fields = ['last_updated']
    
    def get_is_low(self, obj):
        return obj.current_quantity <= obj.min_quantity

class InventoryTransactionSerializer(serializers.ModelSerializer):
    """ઇન્વેન્ટરી ટ્રાન્ઝેક્શન સીરિયલાઇઝર"""
    item_name = serializers.CharField(source='item.name', read_only=True)
    
    class Meta:
        model = InventoryTransaction
        fields = ['id', 'item', 'item_name', 'quantity', 'type', 'notes', 'created_at']
        read_only_fields = ['created_at']

class UpdateInventorySerializer(serializers.Serializer):
    """ઇન્વેન્ટરી અપડેટ કરવા માટેનું સીરિયલાઇઝર"""
    quantity = serializers.DecimalField(max_digits=10, decimal_places=2)
    type = serializers.ChoiceField(choices=['add', 'remove', 'adjust'])
    notes = serializers.CharField(required=False, allow_blank=True)
    
    def validate_quantity(self, value):
        if value <= 0:
            raise serializers.ValidationError("Quantity must be greater than 0")
        return value

class KitchenNotificationSerializer(serializers.Serializer):
    """કિચન નોટિફિકેશન માટેનું સીરિયલાઇઝર"""
    type = serializers.ChoiceField(choices=['new_order', 'status_update', 'inventory_alert'])
    message = serializers.CharField()
    order_id = serializers.IntegerField(required=False)
    item_id = serializers.IntegerField(required=False)
    timestamp = serializers.DateTimeField()

class DailySummarySerializer(serializers.Serializer):
    """દૈનિક સારાંશ સીરિયલાઇઝર"""
    date = serializers.DateField()
    total_orders = serializers.IntegerField()
    completed_orders = serializers.IntegerField()
    cancelled_orders = serializers.IntegerField()
    avg_preparation_time = serializers.FloatField()
    items_prepared = serializers.DictField()  # {item_name: count}