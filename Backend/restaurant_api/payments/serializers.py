from rest_framework import serializers
from .models import RazorpayPayment

class RazorpayOrderSerializer(serializers.Serializer):
    amount = serializers.DecimalField(max_digits=10, decimal_places=2)
    currency = serializers.CharField(default='INR')
    
class RazorpayPaymentSerializer(serializers.ModelSerializer):
    class Meta:
        model = RazorpayPayment
        fields = ['id', 'order', 'razorpay_order_id', 'razorpay_payment_id', 
                 'amount', 'currency', 'status', 'created_at']