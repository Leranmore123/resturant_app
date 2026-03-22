from rest_framework import status, generics, permissions
from rest_framework.response import Response
from rest_framework.decorators import api_view, permission_classes
from rest_framework_simplejwt.tokens import RefreshToken
from django.contrib.auth import get_user_model
from .serializers import (
    UserSerializer, RegisterSerializer, LoginSerializer,
    LoyaltyProgramSerializer, LoyaltyRewardSerializer, 
    LoyaltyTransactionSerializer
)
from .models import LoyaltyProgram, LoyaltyReward, LoyaltyTransaction

User = get_user_model()

class RegisterView(generics.CreateAPIView):
    """યુઝર રજીસ્ટ્રેશન"""
    queryset = User.objects.all()
    serializer_class = RegisterSerializer
    permission_classes = [permissions.AllowAny]

    def post(self, request, *args, **kwargs):
        print("=" * 50)
        print("Register Request Data:", request.data)
        print("=" * 50)
        
        serializer = self.get_serializer(data=request.data)
        if serializer.is_valid():
            user = serializer.save()
            refresh = RefreshToken.for_user(user)
            
            return Response({
                'success': True,
                'message': 'User created successfully',
                'user': UserSerializer(user).data,
                'tokens': {
                    'refresh': str(refresh),
                    'access': str(refresh.access_token),
                }
            }, status=status.HTTP_201_CREATED)
        else:
            print("Serializer Errors:", serializer.errors)
            return Response({
                'success': False,
                'errors': serializer.errors
            }, status=status.HTTP_400_BAD_REQUEST)

@api_view(['POST'])
@permission_classes([permissions.AllowAny])
def login_view(request):
    """યુઝર લોગિન"""
    print("=" * 50)
    print("Login Request Data:", request.data)
    print("=" * 50)
    
    serializer = LoginSerializer(data=request.data)
    if serializer.is_valid():
        user = serializer.validated_data['user']
        refresh = RefreshToken.for_user(user)
        
        print(f"Login successful for user: {user.username}, role: {user.role}")
        
        return Response({
            'success': True,
            'message': 'Login successful',
            'user': UserSerializer(user).data,
            'tokens': {
                'refresh': str(refresh),
                'access': str(refresh.access_token),
            }
        })
    else:
        print("Login Serializer Errors:", serializer.errors)
        return Response({
            'success': False,
            'errors': serializer.errors
        }, status=status.HTTP_400_BAD_REQUEST)

@api_view(['GET'])
@permission_classes([permissions.IsAuthenticated])
def get_profile(request):
    """યુઝર પ્રોફાઇલ મેળવો"""
    serializer = UserSerializer(request.user)
    return Response(serializer.data)

@api_view(['PUT', 'PATCH'])
@permission_classes([permissions.IsAuthenticated])
def update_profile(request):
    """પ્રોફાઇલ અપડેટ કરો"""
    serializer = UserSerializer(request.user, data=request.data, partial=True)
    if serializer.is_valid():
        serializer.save()
        return Response({
            'success': True,
            'message': 'Profile updated successfully',
            'user': serializer.data
        })
    return Response({
        'success': False,
        'errors': serializer.errors
    }, status=status.HTTP_400_BAD_REQUEST)

@api_view(['POST'])
@permission_classes([permissions.AllowAny])
def logout_view(request):
    """લોગઆઉટ"""
    return Response({
        'success': True,
        'message': 'Logged out successfully'
    })

@api_view(['GET'])
@permission_classes([permissions.IsAuthenticated])
def get_loyalty(request):
    """લોયલ્ટી પ્રોગ્રામ મેળવો"""
    loyalty, created = LoyaltyProgram.objects.get_or_create(user=request.user)
    serializer = LoyaltyProgramSerializer(loyalty)
    return Response(serializer.data)

@api_view(['GET'])
@permission_classes([permissions.IsAuthenticated])
def get_loyalty_rewards(request):
    """લોયલ્ટી રિવોર્ડ્સ મેળવો"""
    rewards = LoyaltyReward.objects.filter(is_active=True)
    serializer = LoyaltyRewardSerializer(rewards, many=True)
    return Response(serializer.data)

@api_view(['GET'])
@permission_classes([permissions.IsAuthenticated])
def get_loyalty_transactions(request):
    """લોયલ્ટી ટ્રાન્ઝેક્શન્સ મેળવો"""
    transactions = LoyaltyTransaction.objects.filter(user=request.user)[:10]
    serializer = LoyaltyTransactionSerializer(transactions, many=True)
    return Response(serializer.data)

@api_view(['POST'])
@permission_classes([permissions.IsAuthenticated])
def redeem_reward(request):
    """રિવોર્ડ રિડીમ કરો"""
    reward_id = request.data.get('reward_id')
    
    try:
        reward = LoyaltyReward.objects.get(id=reward_id, is_active=True)
        loyalty = LoyaltyProgram.objects.get(user=request.user)
        
        if loyalty.redeem_points(reward.points_required):
            LoyaltyTransaction.objects.create(
                user=request.user,
                points=reward.points_required,
                type='redeemed',
                description=f"Redeemed: {reward.name}"
            )
            
            return Response({
                'success': True,
                'message': f'Successfully redeemed {reward.name}'
            })
        else:
            return Response({
                'success': False,
                'message': 'Insufficient points'
            }, status=status.HTTP_400_BAD_REQUEST)
            
    except LoyaltyReward.DoesNotExist:
        return Response({
            'success': False,
            'message': 'Reward not found'
        }, status=status.HTTP_404_NOT_FOUND)