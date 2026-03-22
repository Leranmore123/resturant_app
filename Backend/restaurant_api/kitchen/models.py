from django.db import models

# Create your models here.
from django.db import models
from tables.models import TableOrder

class KitchenDisplay(models.Model):
    """Live kitchen orders"""
    order = models.OneToOneField(TableOrder, on_delete=models.CASCADE, related_name='kitchen_display')
    received_at = models.DateTimeField(auto_now_add=True)
    start_time = models.DateTimeField(null=True, blank=True)
    completion_time = models.DateTimeField(null=True, blank=True)
    estimated_time = models.IntegerField(default=15)  # minutes
    
    class Meta:
        ordering = ['received_at']
    
    def __str__(self):
        return f"Kitchen order {self.order.order_number}"

class InventoryItem(models.Model):
    name = models.CharField(max_length=100)
    quantity = models.DecimalField(max_digits=10, decimal_places=2)
    unit = models.CharField(max_length=20, choices=[
        ('kg', 'Kilogram'),
        ('g', 'Gram'),
        ('l', 'Liter'),
        ('ml', 'Milliliter'),
        ('pcs', 'Pieces'),
    ])
    min_quantity = models.DecimalField(max_digits=10, decimal_places=2)
    current_quantity = models.DecimalField(max_digits=10, decimal_places=2)
    last_updated = models.DateTimeField(auto_now=True)
    
    def __str__(self):
        return f"{self.name} - {self.current_quantity} {self.unit}"

class InventoryTransaction(models.Model):
    item = models.ForeignKey(InventoryItem, on_delete=models.CASCADE)
    quantity = models.DecimalField(max_digits=10, decimal_places=2)
    type = models.CharField(max_length=20, choices=[
        ('add', 'Add'),
        ('remove', 'Remove'),
        ('adjust', 'Adjust'),
    ])
    notes = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    
    def __str__(self):
        return f"{self.item.name} - {self.type} - {self.quantity}"