from django.db import models
from django.contrib.auth.models import AbstractUser
from django.utils import timezone

class User(AbstractUser):
    """કસ્ટમ યુઝર મોડલ - ફોન નંબર, એડ્રેસ અને રોલ સાથે"""
    
    ROLE_CHOICES = [
        ('admin', 'Admin'),
        ('kitchen', 'Kitchen Staff'),
        ('waiter', 'Waiter'),
        ('customer', 'Customer'),
    ]
    
    phone = models.CharField(max_length=15, unique=True)
    address = models.TextField(blank=True)
    profile_image = models.ImageField(upload_to='profiles/', null=True, blank=True)
    is_verified = models.BooleanField(default=False)
    role = models.CharField(max_length=20, choices=ROLE_CHOICES, default='customer')
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        db_table = 'users'
        ordering = ['-date_joined']
        
    def __str__(self):
        return f"{self.username} - {self.role}"

class LoyaltyProgram(models.Model):
    """લોયલ્ટી પ્રોગ્રામ - પોઇન્ટ્સ અને ટાયર"""
    TIER_CHOICES = [
        ('bronze', 'Bronze'),
        ('silver', 'Silver'),
        ('gold', 'Gold'),
        ('platinum', 'Platinum'),
    ]
    
    user = models.OneToOneField(User, on_delete=models.CASCADE, related_name='loyalty')
    points = models.IntegerField(default=0)
    tier = models.CharField(max_length=20, choices=TIER_CHOICES, default='bronze')
    total_spent = models.DecimalField(max_digits=10, decimal_places=2, default=0)
    joined_at = models.DateTimeField(auto_now_add=True)
    last_updated = models.DateTimeField(auto_now=True)
    
    def calculate_tier(self):
        """ટાયર કેલ્ક્યુલેટ કરો"""
        if self.total_spent >= 50000:
            self.tier = 'platinum'
        elif self.total_spent >= 25000:
            self.tier = 'gold'
        elif self.total_spent >= 10000:
            self.tier = 'silver'
        else:
            self.tier = 'bronze'
        self.save()
    
    def add_points(self, amount):
        """પોઇન્ટ્સ ઉમેરો (₹10 = 1 પોઇન્ટ)"""
        points_earned = int(amount / 10)
        self.points += points_earned
        self.total_spent += amount
        self.calculate_tier()
        self.save()
        return points_earned
    
    def redeem_points(self, points):
        """પોઇન્ટ્સ રિડીમ કરો"""
        if self.points >= points:
            self.points -= points
            self.save()
            return True
        return False
    
    def __str__(self):
        return f"{self.user.username} - {self.tier} - {self.points} points"

class LoyaltyReward(models.Model):
    """લોયલ્ટી રિવોર્ડ્સ"""
    name = models.CharField(max_length=100)
    description = models.TextField()
    points_required = models.IntegerField()
    discount_percentage = models.IntegerField(null=True, blank=True)
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    
    def __str__(self):
        return f"{self.name} - {self.points_required} points"

class LoyaltyTransaction(models.Model):
    """લોયલ્ટી ટ્રાન્ઝેક્શન હિસ્ટ્રી"""
    TRANSACTION_TYPES = [
        ('earned', 'Earned'),
        ('redeemed', 'Redeemed'),
    ]
    
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='loyalty_transactions')
    points = models.IntegerField()
    type = models.CharField(max_length=10, choices=TRANSACTION_TYPES)
    description = models.CharField(max_length=200)
    created_at = models.DateTimeField(auto_now_add=True)
    
    class Meta:
        ordering = ['-created_at']
    
    def __str__(self):
        return f"{self.user.username} - {self.type} - {self.points} points"