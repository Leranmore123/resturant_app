from rest_framework import serializers
from django.contrib.auth import authenticate
from .models import User, LoyaltyProgram, LoyaltyReward, LoyaltyTransaction

class UserSerializer(serializers.ModelSerializer):
    """યુઝર સીરિયલાઇઝર"""
    class Meta:
        model = User
        fields = ['id', 'username', 'email', 'phone', 'first_name', 'last_name', 
                 'address', 'profile_image', 'is_verified', 'role', 'date_joined']
        read_only_fields = ['id', 'is_verified', 'date_joined']

class RegisterSerializer(serializers.ModelSerializer):
    """રજીસ્ટ્રેશન સીરિયલાઇઝર"""
    password = serializers.CharField(write_only=True, min_length=6)
    password2 = serializers.CharField(write_only=True, min_length=6)

    class Meta:
        model = User
        fields = ['username', 'email', 'phone', 'password', 'password2', 
                 'first_name', 'last_name', 'address']

    def validate(self, data):
        # ડીબગ માટે
        print("Validate data:", data)
        
        if data['password'] != data['password2']:
            raise serializers.ValidationError({"password": "Passwords do not match"})
        
        if User.objects.filter(email=data['email']).exists():
            raise serializers.ValidationError({"email": "Email already exists"})
        
        if User.objects.filter(username=data['username']).exists():
            raise serializers.ValidationError({"username": "Username already exists"})
        
        if User.objects.filter(phone=data['phone']).exists():
            raise serializers.ValidationError({"phone": "Phone number already exists"})
        
        return data

    def create(self, validated_data):
        validated_data.pop('password2')
        user = User.objects.create_user(
            username=validated_data['username'],
            email=validated_data['email'],
            password=validated_data['password'],
            phone=validated_data.get('phone', ''),
            first_name=validated_data.get('first_name', ''),
            last_name=validated_data.get('last_name', ''),
            address=validated_data.get('address', ''),
            role='customer'  # નવા યુઝરને ડિફોલ્ટ રોલ customer
        )
        
        # લોયલ્ટી પ્રોગ્રામ બનાવો
        LoyaltyProgram.objects.create(user=user)
        
        return user

class LoginSerializer(serializers.Serializer):
    """લોગિન સીરિયલાઇઝર"""
    username = serializers.CharField()
    password = serializers.CharField(write_only=True)

    def validate(self, data):
        username = data.get('username')
        password = data.get('password')

        if username and password:
            # username અથવા email થી authenticate કરો
            if '@' in username:
                try:
                    user_obj = User.objects.get(email=username)
                    username = user_obj.username
                except User.DoesNotExist:
                    pass
            
            user = authenticate(username=username, password=password)
            
            if user:
                if user.is_active:
                    data['user'] = user
                else:
                    raise serializers.ValidationError("User account is disabled")
            else:
                raise serializers.ValidationError("Invalid username or password")
        else:
            raise serializers.ValidationError("Must include username and password")
        
        return data

class LoyaltyProgramSerializer(serializers.ModelSerializer):
    """લોયલ્ટી પ્રોગ્રામ સીરિયલાઇઝર"""
    class Meta:
        model = LoyaltyProgram
        fields = ['points', 'tier', 'total_spent', 'joined_at']

class LoyaltyRewardSerializer(serializers.ModelSerializer):
    """લોયલ્ટી રિવોર્ડ સીરિયલાઇઝર"""
    class Meta:
        model = LoyaltyReward
        fields = ['id', 'name', 'description', 'points_required', 'discount_percentage', 'is_active']

class LoyaltyTransactionSerializer(serializers.ModelSerializer):
    """લોયલ્ટી ટ્રાન્ઝેક્શન સીરિયલાઇઝર"""
    class Meta:
        model = LoyaltyTransaction
        fields = ['id', 'points', 'type', 'description', 'created_at']