from decimal import Decimal
from django.db import models
from django.contrib.auth import get_user_model
from api.models import MenuItem
import qrcode
from io import BytesIO
from django.core.files import File
from PIL import Image

User = get_user_model()

class Table(models.Model):
    """ટેબલ મોડલ"""
    TABLE_STATUS = [
        ('available', 'Available'),
        ('occupied', 'Occupied'),
        ('reserved', 'Reserved'),
        ('cleaning', 'Cleaning'),
    ]
    
    TABLE_LOCATION = [
        ('indoor', 'Indoor'),
        ('outdoor', 'Outdoor'),
        ('balcony', 'Balcony'),
        ('private', 'Private Room'),
    ]
    
    table_number = models.CharField(max_length=10, unique=True)
    capacity = models.IntegerField()
    location = models.CharField(max_length=20, choices=TABLE_LOCATION, default='indoor')
    status = models.CharField(max_length=20, choices=TABLE_STATUS, default='available')
    qr_code = models.ImageField(upload_to='qr_codes/', blank=True, null=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    def save(self, *args, **kwargs):
        if not self.qr_code:
            qr = qrcode.QRCode(
                version=1,
                box_size=10,
                border=5,
            )
            qr.add_data(f'table://{self.table_number}')
            qr.make(fit=True)
            
            img = qr.make_image(fill_color="black", back_color="white")
            buffer = BytesIO()
            img.save(buffer, format='PNG')
            filename = f'table_{self.table_number}.png'
            self.qr_code.save(filename, File(buffer), save=False)
        
        super().save(*args, **kwargs)
    
    def __str__(self):
        return f"Table {self.table_number} - {self.capacity} seats ({self.status})"

class TableOrder(models.Model):
    """ટેબલ ઓર્ડર મોડલ"""
    ORDER_STATUS = [
        ('pending', 'Pending'),
        ('cooking', 'Cooking'),
        ('ready', 'Ready'),
        ('served', 'Served'),
        ('cancelled', 'Cancelled'),
    ]
    
    PAYMENT_STATUS = [
        ('pending', 'Pending'),
        ('completed', 'Completed'),
        ('split', 'Split Payment'),
    ]
    
    PAYMENT_METHOD = [
        ('cash', 'Cash'),
        ('card', 'Card'),
        ('upi', 'UPI'),
        ('qr', 'QR Code'),
    ]
    
    table = models.ForeignKey(Table, on_delete=models.CASCADE, related_name='orders')
    waiter = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, blank=True, related_name='waiter_orders')
    order_number = models.CharField(max_length=20, unique=True, blank=True)
    customer_name = models.CharField(max_length=100, blank=True, default='Guest')
    customer_count = models.IntegerField(default=1)
    
    # Amount details
    subtotal = models.DecimalField(max_digits=10, decimal_places=2, default=Decimal('0'))
    tax_amount = models.DecimalField(max_digits=10, decimal_places=2, default=Decimal('0'))
    grand_total = models.DecimalField(max_digits=10, decimal_places=2, default=Decimal('0'))
    
    # Status
    order_status = models.CharField(max_length=20, choices=ORDER_STATUS, default='pending')
    payment_status = models.CharField(max_length=20, choices=PAYMENT_STATUS, default='pending')
    payment_method = models.CharField(max_length=20, choices=PAYMENT_METHOD, blank=True, null=True)
    
    special_instructions = models.TextField(blank=True)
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
            self.order_number = f"TBL{date_str}{random_num}"
        super().save(*args, **kwargs)
    
    def calculate_totals(self):
        """ઓર્ડરની કુલ કિંમત ગણો"""
        items = self.items.all()
        self.subtotal = sum(item.total_price for item in items)
        self.tax_amount = self.subtotal * Decimal('0.1')  # 10% GST
        self.grand_total = self.subtotal + self.tax_amount
        self.save()
    
    def __str__(self):
        return f"Table {self.table.table_number} - {self.order_number}"

class TableOrderItem(models.Model):
    """ટેબલ ઓર્ડર આઇટમ મોડલ"""
    ITEM_STATUS = [
        ('pending', 'Pending'),
        ('cooking', 'Cooking'),
        ('ready', 'Ready'),
        ('served', 'Served'),
    ]
    
    order = models.ForeignKey(TableOrder, on_delete=models.CASCADE, related_name='items')
    menu_item = models.ForeignKey(MenuItem, on_delete=models.CASCADE)
    quantity = models.IntegerField(default=1)
    unit_price = models.DecimalField(max_digits=10, decimal_places=2)
    total_price = models.DecimalField(max_digits=10, decimal_places=2, default=Decimal('0'))
    status = models.CharField(max_length=20, choices=ITEM_STATUS, default='pending')
    special_requests = models.TextField(blank=True)
    
    def save(self, *args, **kwargs):
        self.total_price = self.unit_price * Decimal(str(self.quantity))
        super().save(*args, **kwargs)
    
    def __str__(self):
        return f"{self.quantity}x {self.menu_item.name}"