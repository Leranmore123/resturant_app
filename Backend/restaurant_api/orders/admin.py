from django.contrib import admin

# Register your models here.
from django.contrib import admin
from .models import Order, OrderItem, OrderStatusHistory

class OrderItemInline(admin.TabularInline):
    model = OrderItem
    extra = 0
    readonly_fields = ['unit_price', 'total_price']

class OrderStatusHistoryInline(admin.TabularInline):
    model = OrderStatusHistory
    extra = 0
    readonly_fields = ['created_at']

@admin.register(Order)
class OrderAdmin(admin.ModelAdmin):
    list_display = ['order_number', 'user', 'grand_total', 'order_status', 
                   'payment_status', 'created_at']
    list_filter = ['order_status', 'payment_status', 'payment_method', 'created_at']
    search_fields = ['order_number', 'user__username', 'user__email']
    readonly_fields = ['order_number', 'subtotal', 'tax_amount', 'grand_total', 'created_at']
    inlines = [OrderItemInline, OrderStatusHistoryInline]
    
    fieldsets = (
        ('Order Info', {
            'fields': ('order_number', 'user', 'created_at')
        }),
        ('Amount Details', {
            'fields': ('subtotal', 'tax_amount', 'delivery_charge', 'discount_amount', 'grand_total')
        }),
        ('Status', {
            'fields': ('order_status', 'payment_status', 'payment_method')
        }),
        ('Delivery', {
            'fields': ('delivery_address', 'delivery_instructions', 'contact_phone',
                      'estimated_delivery_time', 'delivered_at')
        }),
    )

@admin.register(OrderItem)
class OrderItemAdmin(admin.ModelAdmin):
    list_display = ['order', 'menu_item', 'quantity', 'unit_price', 'total_price']
    list_filter = ['order__order_status']
    search_fields = ['order__order_number', 'menu_item__name']

@admin.register(OrderStatusHistory)
class OrderStatusHistoryAdmin(admin.ModelAdmin):
    list_display = ['order', 'status', 'created_at']
    list_filter = ['status', 'created_at']
    readonly_fields = ['created_at']