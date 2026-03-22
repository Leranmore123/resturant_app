from rest_framework import serializers
from .models import Category, MenuItem, Offer, Review
from users.serializers import UserSerializer

class CategorySerializer(serializers.ModelSerializer):
    """કેટેગરી સીરિયલાઇઝર"""
    class Meta:
        model = Category
        fields = ['id', 'name', 'description', 'image', 'icon', 'color', 'is_active']

class MenuItemSerializer(serializers.ModelSerializer):
    """મેનુ આઇટમ સીરિયલાઇઝર"""
    category_name = serializers.CharField(source='category.name', read_only=True)
    category_id = serializers.IntegerField(write_only=True)
    
    class Meta:
        model = MenuItem
        fields = ['id', 'category_id', 'category_name', 'name', 'description', 'price', 
                 'image', 'is_available', 'is_vegetarian', 'is_spicy', 
                 'preparation_time', 'rating', 'reviews_count']

class MenuItemDetailSerializer(serializers.ModelSerializer):
    """મેનુ આઇટમ ડિટેઇલ સીરિયલાઇઝર"""
    category = CategorySerializer(read_only=True)
    
    class Meta:
        model = MenuItem
        fields = '__all__'

class OfferSerializer(serializers.ModelSerializer):
    """ઓફર સીરિયલાઇઝર"""
    class Meta:
        model = Offer
        fields = ['id', 'title', 'description', 'code', 'discount_percentage', 
                 'valid_from', 'valid_to', 'is_active']

class ReviewSerializer(serializers.ModelSerializer):
    """રિવ્યુ સીરિયલાઇઝર"""
    user_details = UserSerializer(source='user', read_only=True)
    
    class Meta:
        model = Review
        fields = ['id', 'user', 'user_details', 'menu_item', 'rating', 'comment', 'created_at']
        read_only_fields = ['user']

    def validate(self, data):
        """ચેક કરો કે યુઝરે પહેલેથી રિવ્યુ આપ્યો છે કે નહીં"""
        user = self.context['request'].user
        menu_item = data.get('menu_item')
        
        if self.instance is None:  # Create operation
            if Review.objects.filter(user=user, menu_item=menu_item).exists():
                raise serializers.ValidationError("You have already reviewed this item")
        return data

class HomeDataSerializer(serializers.Serializer):
    """હોમ પેજ ડેટા સીરિયલાઇઝર"""
    categories = CategorySerializer(many=True)
    featured = MenuItemSerializer(many=True)
    offers = OfferSerializer(many=True)