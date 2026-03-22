from django.contrib import admin

# Register your models here.
from django.contrib import admin
from .models import KitchenDisplay, InventoryItem, InventoryTransaction

@admin.register(KitchenDisplay)
class KitchenDisplayAdmin(admin.ModelAdmin):
    list_display = ['order', 'received_at', 'start_time', 'completion_time', 'estimated_time']
    list_filter = ['received_at']

@admin.register(InventoryItem)
class InventoryItemAdmin(admin.ModelAdmin):
    list_display = ['name', 'current_quantity', 'unit', 'min_quantity', 'last_updated']
    list_filter = ['unit']

@admin.register(InventoryTransaction)
class InventoryTransactionAdmin(admin.ModelAdmin):
    list_display = ['item', 'quantity', 'type', 'created_at']
    list_filter = ['type', 'created_at']