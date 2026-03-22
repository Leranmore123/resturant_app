import razorpay
import json
from django.conf import settings
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated, AllowAny
from rest_framework.response import Response
from orders.models import Order

# Razorpay client initialize
client = razorpay.Client(auth=(settings.RAZORPAY_KEY_ID, settings.RAZORPAY_KEY_SECRET))

@api_view(['POST'])
@permission_classes([IsAuthenticated])
def create_razorpay_order(request):
    """Razorpay Order બનાવો"""
    try:
        data = json.loads(request.body)
        amount = data.get('amount')
        currency = data.get('currency', 'INR')
        
        if not amount:
            return Response({'error': 'Amount is required'}, status=400)
        
        # Convert to paise (Razorpay expects amount in paise)
        amount_in_paise = int(float(amount) * 100)
        
        # Razorpay order data
        order_data = {
            'amount': amount_in_paise,
            'currency': currency,
            'receipt': f'receipt_{request.user.id}',
            'payment_capture': 1  # Auto capture
        }
        
        # Razorpay order create
        razorpay_order = client.order.create(data=order_data)
        
        return Response({
            'success': True,
            'order_id': razorpay_order['id'],
            'amount': amount,
            'currency': currency,
            'key_id': settings.RAZORPAY_KEY_ID,
        })
    except Exception as e:
        return Response({
            'success': False,
            'error': str(e)
        }, status=500)

@api_view(['POST'])
@permission_classes([IsAuthenticated])
def verify_payment(request):
    """Razorpay પેમેન્ટ વેરિફાય કરો"""
    try:
        data = json.loads(request.body)
        razorpay_order_id = data.get('razorpay_order_id')
        razorpay_payment_id = data.get('razorpay_payment_id')
        razorpay_signature = data.get('razorpay_signature')
        
        # પેમેન્ટ વેરિફિકેશન
        params_dict = {
            'razorpay_order_id': razorpay_order_id,
            'razorpay_payment_id': razorpay_payment_id,
            'razorpay_signature': razorpay_signature
        }
        
        # Verify signature
        client.utility.verify_payment_signature(params_dict)
        
        return Response({
            'success': True,
            'message': 'Payment verified successfully'
        })
    except razorpay.errors.SignatureVerificationError:
        return Response({
            'success': False,
            'error': 'Payment verification failed'
        }, status=400)
    except Exception as e:
        return Response({
            'success': False,
            'error': str(e)
        }, status=500)

@api_view(['GET'])
@permission_classes([AllowAny])
def get_razorpay_key(request):
    """Razorpay Key ID મેળવો"""
    return Response({
        'key_id': settings.RAZORPAY_KEY_ID
    })