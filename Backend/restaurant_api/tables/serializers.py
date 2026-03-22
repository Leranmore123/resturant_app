from rest_framework import serializers
from .models import Table, TableOrder, TableOrderItem
from api.models import MenuItem
from api.serializers import MenuItemSerializer
from decimal import Decimal

class TableSerializer(serializers.ModelSerializer):
    """ટેબલ સીરિયલાઇઝર"""
    class Meta:
        model = Table
        fields = ['id', 'table_number', 'capacity', 'location', 'status', 'qr_code', 'created_at', 'updated_at']
        read_only_fields = ['id', 'qr_code', 'created_at', 'updated_at']

class TableOrderItemSerializer(serializers.ModelSerializer):
    """ટેબલ ઓર્ડર આઇટમ સીરિયલાઇઝર"""
    menu_item_details = MenuItemSerializer(source='menu_item', read_only=True)
    
    class Meta:
        model = TableOrderItem
        fields = ['id', 'order', 'menu_item', 'menu_item_details', 'quantity', 
                 'unit_price', 'total_price', 'status', 'special_requests']
        read_only_fields = ['total_price']

class TableOrderListSerializer(serializers.ModelSerializer):
    """ટેબલ ઓર્ડર લિસ્ટ સીરિયલાઇઝર"""
    table_number = serializers.CharField(source='table.table_number', read_only=True)
    waiter_name = serializers.CharField(source='waiter.get_full_name', read_only=True)
    items_count = serializers.SerializerMethodField()
    
    class Meta:
        model = TableOrder
        fields = ['id', 'order_number', 'table', 'table_number', 'waiter', 'waiter_name',
                 'customer_name', 'customer_count', 'subtotal', 'tax_amount', 
                 'grand_total', 'order_status', 'payment_status', 'payment_method',
                 'created_at', 'items_count']
    
    def get_items_count(self, obj):
        return obj.items.count()

class TableOrderDetailSerializer(serializers.ModelSerializer):
    """ટેબલ ઓર્ડર ડિટેઇલ સીરિયલાઇઝર"""
    table_details = TableSerializer(source='table', read_only=True)
    waiter_details = serializers.SerializerMethodField()
    items = TableOrderItemSerializer(many=True, read_only=True)
    
    class Meta:
        model = TableOrder
        fields = ['id', 'order_number', 'table', 'table_details', 'waiter', 'waiter_details',
                 'customer_name', 'customer_count', 'subtotal', 'tax_amount', 
                 'grand_total', 'order_status', 'payment_status', 'payment_method',
                 'special_instructions', 'created_at', 'updated_at', 'items']
    
    def get_waiter_details(self, obj):
        if obj.waiter:
            from users.serializers import UserSerializer
            return UserSerializer(obj.waiter).data
        return None

class CreateTableOrderSerializer(serializers.ModelSerializer):
    items = serializers.ListField(child=serializers.DictField(), write_only=True)
    
    class Meta:
        model = TableOrder
        fields = ['customer_name', 'customer_count', 'special_instructions', 'items']
    
    def validate_items(self, value):
        print("=" * 40)
        print("validate_items called")
        print("Items value:", value)
        print("Items type:", type(value))
        print("=" * 40)
        
        if not value:
            raise serializers.ValidationError("At least one item is required")
        
        for idx, item in enumerate(value):
            print(f"Item {idx}: {item}")
            
            if not item.get('menu_item_id'):
                print(f"Item {idx} missing menu_item_id")
                raise serializers.ValidationError(f"Item {idx}: Menu item ID is required")
            
            quantity = item.get('quantity')
            print(f"Quantity: {quantity}, type: {type(quantity)}")
            
            if not quantity:
                print(f"Item {idx} missing quantity")
                raise serializers.ValidationError(f"Item {idx}: Quantity is required")
            
            try:
                qty = int(quantity)
                if qty < 1:
                    raise serializers.ValidationError(f"Item {idx}: Quantity must be at least 1")
            except (ValueError, TypeError):
                raise serializers.ValidationError(f"Item {idx}: Invalid quantity value")
        
        return value
    
    def create(self, validated_data):
        print("=" * 40)
        print("Create method called")
        print("Validated data:", validated_data)
        print("=" * 40)
        
        items_data = validated_data.pop('items')
        table = self.context['table']
        waiter = self.context['request'].user
        
        print(f"Table: {table.id}, Waiter: {waiter}")
        print(f"Items data: {items_data}")
        
        # Create order
        order = TableOrder.objects.create(
            table=table,
            waiter=waiter,
            customer_name=validated_data.get('customer_name', 'Guest'),
            customer_count=validated_data.get('customer_count', 1),
            special_instructions=validated_data.get('special_instructions', '')
        )
        
        print(f"Order created: {order.id}")
        
        subtotal = Decimal('0')
        
        for idx, item_data in enumerate(items_data):
            menu_item_id = item_data.get('menu_item_id')
            quantity = Decimal(str(item_data.get('quantity', 1)))
            
            print(f"Processing item {idx}: menu_item_id={menu_item_id}, quantity={quantity}")
            
            try:
                menu_item = MenuItem.objects.get(id=menu_item_id)
                print(f"Found menu item: {menu_item.name}, price: {menu_item.price}")
            except MenuItem.DoesNotExist:
                print(f"Menu item {menu_item_id} not found!")
                raise serializers.ValidationError(f"Menu item with id {menu_item_id} not found")
            
            unit_price = Decimal(str(menu_item.price))
            total_price = unit_price * quantity
            
            TableOrderItem.objects.create(
                order=order,
                menu_item=menu_item,
                unit_price=unit_price,
                quantity=quantity,
                total_price=total_price,
                special_requests=item_data.get('special_requests', ''),
                status='pending'
            )
            subtotal += total_price
            print(f"Item added, subtotal now: {subtotal}")
        
        # Calculate totals
        tax_rate = Decimal('0.1')
        tax_amount = subtotal * tax_rate
        grand_total = subtotal + tax_amount
        
        order.subtotal = subtotal
        order.tax_amount = tax_amount
        order.grand_total = grand_total
        order.save()
        
        print(f"Order totals: subtotal={subtotal}, tax={tax_amount}, grand_total={grand_total}")
        
        # Add to kitchen display
        try:
            from kitchen.models import KitchenDisplay
            KitchenDisplay.objects.create(
                order=order,
                estimated_time=15
            )
            print("Added to kitchen display")
        except ImportError:
            print("Kitchen app not installed")
        
        return order

class UpdateOrderStatusSerializer(serializers.Serializer):
    """ઓર્ડર સ્ટેટસ અપડેટ કરવા માટેનું સીરિયલાઇઝર"""
    status = serializers.ChoiceField(choices=[
        ('pending', 'Pending'),
        ('cooking', 'Cooking'),
        ('ready', 'Ready'),
        ('served', 'Served'),
        ('cancelled', 'Cancelled'),
    ])

class QRPaymentSerializer(serializers.Serializer):
    """QR પેમેન્ટ માટેનું સીરિયલાઇઝર"""
    amount = serializers.DecimalField(max_digits=10, decimal_places=2)

class SplitPaymentSerializer(serializers.Serializer):
    """સ્પ્લિટ પેમેન્ટ માટેનું સીરિયલાઇઝર"""
    amounts = serializers.ListField(
        child=serializers.DecimalField(max_digits=10, decimal_places=2)
    )

class TableStatusUpdateSerializer(serializers.Serializer):
    """ટેબલ સ્ટેટસ અપડેટ કરવા માટેનું સીરિયલાઇઝર"""
    status = serializers.ChoiceField(choices=[
        ('available', 'Available'),
        ('occupied', 'Occupied'),
        ('reserved', 'Reserved'),
        ('cleaning', 'Cleaning'),
    ])

class QRScanSerializer(serializers.Serializer):
    """QR સ્કેન કરવા માટેનું સીરિયલાઇઝર"""
    qr_data = serializers.CharField()