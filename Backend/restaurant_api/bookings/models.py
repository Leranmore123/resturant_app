from django.db import models
from django.contrib.auth import get_user_model
from django.core.validators import MinValueValidator, MaxValueValidator

User = get_user_model()

class Table(models.Model):
    """
    ટેબલ મોડલ
    """
    TABLE_LOCATION = [
        ('indoor', 'Indoor'),
        ('outdoor', 'Outdoor'),
        ('balcony', 'Balcony'),
        ('private', 'Private Room'),
    ]
    
    table_number = models.CharField(max_length=10, unique=True)
    capacity = models.IntegerField(validators=[MinValueValidator(1), MaxValueValidator(20)])
    location = models.CharField(max_length=20, choices=TABLE_LOCATION, default='indoor')
    is_available = models.BooleanField(default=True)
    description = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    
    def __str__(self):
        return f"Table {self.table_number} ({self.capacity} seats, {self.location})"

class Booking(models.Model):
    """
    બુકિંગ મોડલ
    """
    BOOKING_STATUS = [
        ('pending', 'Pending'),
        ('confirmed', 'Confirmed'),
        ('cancelled', 'Cancelled'),
        ('completed', 'Completed'),
        ('no_show', 'No Show'),
    ]
    
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='bookings')
    table = models.ForeignKey(Table, on_delete=models.CASCADE, related_name='bookings')
    
    booking_date = models.DateField()
    booking_time = models.TimeField()
    number_of_guests = models.IntegerField(validators=[MinValueValidator(1)])
    
    # Contact details
    customer_name = models.CharField(max_length=100)
    customer_phone = models.CharField(max_length=15)
    customer_email = models.EmailField()
    
    # Special requests
    special_requests = models.TextField(blank=True)
    
    # Status
    status = models.CharField(max_length=20, choices=BOOKING_STATUS, default='pending')
    
    # Metadata
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        unique_together = ['table', 'booking_date', 'booking_time']
        ordering = ['-booking_date', '-booking_time']
    
    def __str__(self):
        return f"{self.customer_name} - Table {self.table.table_number} on {self.booking_date} at {self.booking_time}"