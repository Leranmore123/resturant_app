from django.contrib import admin
from .models import Table, TableOrder, TableOrderItem

@admin.register(Table)
class TableAdmin(admin.ModelAdmin):
    list_display = ['table_number', 'capacity', 'location', 'status', 'created_at']
    list_filter = ['status', 'location']
    search_fields = ['table_number']
    list_editable = ['status']
    readonly_fields = ['qr_code']

@admin.register(TableOrder)
class TableOrderAdmin(admin.ModelAdmin):
    list_display = ['order_number', 'table', 'waiter', 'order_status', 'payment_status', 'grand_total', 'created_at']
    list_filter = ['order_status', 'payment_status']
    search_fields = ['order_number', 'customer_name']
    readonly_fields = ['order_number', 'created_at']

@admin.register(TableOrderItem)
class TableOrderItemAdmin(admin.ModelAdmin):
    list_display = ['order', 'menu_item', 'quantity', 'unit_price', 'total_price', 'status']
    list_filter = ['status']
    search_fields = ['order__order_number', 'menu_item__name']