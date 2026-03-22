from django.db import models
from django.contrib.auth import get_user_model
from api.models import MenuItem
from decimal import Decimal  # આ લાઇન છે ખાતરી કરો

User = get_user_model()

class Order(models.Model):
    """
    ઓર્ડર મોડલ
    """
    ORDER_STATUS = [
        ('pending', 'Pending'),
        ('confirmed', 'Confirmed'),
        ('preparing', 'Preparing'),
        ('ready', 'Ready for Pickup'),
        ('out_for_delivery', 'Out for Delivery'),
        ('delivered', 'Delivered'),
        ('cancelled', 'Cancelled'),
    ]
    
    PAYMENT_STATUS = [
        ('pending', 'Pending'),
        ('completed', 'Completed'),
        ('failed', 'Failed'),
        ('refunded', 'Refunded'),
    ]
    
    PAYMENT_METHOD = [
        ('cash', 'Cash on Delivery'),
        ('card', 'Credit/Debit Card'),
        ('upi', 'UPI'),
        ('online', 'Online Payment'),
    ]
    
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='orders')
    order_number = models.CharField(max_length=20, unique=True)
    
    # Amount details
    subtotal = models.DecimalField(max_digits=10, decimal_places=2, default=0)
    tax_amount = models.DecimalField(max_digits=10, decimal_places=2, default=0)
    delivery_charge = models.DecimalField(max_digits=10, decimal_places=2, default=Decimal('2.99'))  # Decimal માં બદલો
    discount_amount = models.DecimalField(max_digits=10, decimal_places=2, default=Decimal('0.00'))  # Decimal માં બદલો
    grand_total = models.DecimalField(max_digits=10, decimal_places=2, default=0)
    
    # Status
    order_status = models.CharField(max_length=20, choices=ORDER_STATUS, default='pending')
    payment_status = models.CharField(max_length=20, choices=PAYMENT_STATUS, default='pending')
    payment_method = models.CharField(max_length=20, choices=PAYMENT_METHOD, default='cash')
    
    # Delivery details
    delivery_address = models.TextField()
    delivery_instructions = models.TextField(blank=True)
    contact_phone = models.CharField(max_length=15)
    
    # Tracking
    estimated_delivery_time = models.DateTimeField(null=True, blank=True)
    delivered_at = models.DateTimeField(null=True, blank=True)
    
    # Metadata
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        ordering = ['-created_at']
    
    def save(self, *args, **kwargs):
        if not self.order_number:
            import random
            import datetime
            date_str = datetime.datetime.now().strftime('%Y%m%d')
            random_num = random.randint(1000, 9999)
            self.order_number = f"ORD{date_str}{random_num}"
        super().save(*args, **kwargs)
    
    def calculate_totals(self):
        """ઓર્ડરની કુલ કિંમત ગણો"""
        items = self.items.all()
        self.subtotal = sum(item.total_price for item in items)
        self.tax_amount = self.subtotal * Decimal('0.1')  # 10% GST
        # બધી કિંમતો Decimal છે એટલે સરવાળો સરળતાથી થશે
        self.grand_total = self.subtotal + self.tax_amount + self.delivery_charge - self.discount_amount
        self.save()
    
    def __str__(self):
        return f"Order #{self.order_number} - {self.user.username}"

class OrderItem(models.Model):
    """
    ઓર્ડર આઇટમ મોડલ
    """
    order = models.ForeignKey(Order, on_delete=models.CASCADE, related_name='items')
    menu_item = models.ForeignKey(MenuItem, on_delete=models.CASCADE)
    quantity = models.IntegerField(default=1)
    unit_price = models.DecimalField(max_digits=10, decimal_places=2)
    total_price = models.DecimalField(max_digits=10, decimal_places=2)
    special_requests = models.TextField(blank=True)
    
    # Selected options (JSON format)
    selected_options = models.JSONField(default=dict, blank=True)
    
    def save(self, *args, **kwargs):
        self.total_price = self.unit_price * self.quantity
        super().save(*args, **kwargs)
    
    def __str__(self):
        return f"{self.quantity}x {self.menu_item.name}"

class OrderStatusHistory(models.Model):
    """
    ઓર્ડર સ્ટેટસ હિસ્ટ્રી - ટ્રેકિંગ માટે
    """
    order = models.ForeignKey(Order, on_delete=models.CASCADE, related_name='status_history')
    status = models.CharField(max_length=20, choices=Order.ORDER_STATUS)
    notes = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    
    class Meta:
        ordering = ['created_at']
    
    def __str__(self):
        return f"{self.order.order_number} - {self.status} at {self.created_at}"