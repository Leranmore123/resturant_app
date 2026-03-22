from django.shortcuts import render
from rest_framework import viewsets, status, generics, permissions
from rest_framework.decorators import api_view, permission_classes, action
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from django.db.models import Q, Avg
from django.utils import timezone
from .models import Category, MenuItem, Offer, Review
from .serializers import (
    CategorySerializer, MenuItemSerializer, MenuItemDetailSerializer,
    OfferSerializer, ReviewSerializer, HomeDataSerializer
)

class CategoryViewSet(viewsets.ModelViewSet):
    """કેટેગરી વ્યૂસેટ"""
    queryset = Category.objects.filter(is_active=True)
    serializer_class = CategorySerializer
    permission_classes = [AllowAny]
    pagination_class = None  # 🔥 IMPORTANT: Disable pagination for categories  # 🔥 IMPORTANT: Disable pagination for categories

class MenuItemViewSet(viewsets.ModelViewSet):
    """મેનુ આઇટમ વ્યૂસેટ"""
    queryset = MenuItem.objects.filter(is_available=True)
    permission_classes = [AllowAny]
    
    def get_serializer_class(self):
        """વિવિધ એક્શન માટે અલગ સીરિયલાઇઝર"""
        if self.action == 'retrieve':
            return MenuItemDetailSerializer
        return MenuItemSerializer
    
    def get_queryset(self):
        queryset = super().get_queryset()
        
        # Debug print (optional)
        print("=" * 50)
        print("Menu Items API Called")
        print("Query params:", self.request.query_params)
        
        # Category filter
        category = self.request.query_params.get('category', None)
        print(f"Category param: {category}")
        
        if category and category != 'all':
            try:
                # If category is a number (ID)
                if category.isdigit():
                    print(f"Filtering by category ID: {category}")
                    queryset = queryset.filter(category_id=int(category))
                else:
                    # Filter by category name
                    print(f"Filtering by category name: {category}")
                    queryset = queryset.filter(category__name__iexact=category)
                print(f"Filtered count: {queryset.count()}")
            except Exception as e:
                print(f"Category filter error: {e}")
        
        # Search filter
        search = self.request.query_params.get('search', None)
        if search:
            queryset = queryset.filter(
                Q(name__icontains=search) | 
                Q(description__icontains=search)
            )
        
        # Vegetarian filter
        vegetarian = self.request.query_params.get('vegetarian', None)
        if vegetarian == 'true':
            queryset = queryset.filter(is_vegetarian=True)
        
        # Spicy filter
        spicy = self.request.query_params.get('spicy', None)
        if spicy == 'true':
            queryset = queryset.filter(is_spicy=True)
        
        # Sorting
        sort_by = self.request.query_params.get('sort_by', 'popular')
        if sort_by == 'price_low':
            queryset = queryset.order_by('price')
        elif sort_by == 'price_high':
            queryset = queryset.order_by('-price')
        elif sort_by == 'rating':
            queryset = queryset.order_by('-rating')
        else:  # popular
            queryset = queryset.order_by('-reviews_count', '-rating')
        
        print(f"Total items after filters: {queryset.count()}")
        return queryset

@api_view(['GET'])
@permission_classes([AllowAny])
def get_home_data(request):
    """હોમ પેજ માટે બધો ડેટા મેળવો"""
    categories = Category.objects.filter(is_active=True)
    featured = MenuItem.objects.filter(is_available=True).order_by('-rating')[:6]
    offers = Offer.objects.filter(
        is_active=True, 
        valid_to__gte=timezone.now()
    )[:3]
    
    data = {
        'categories': CategorySerializer(categories, many=True).data,
        'featured': MenuItemSerializer(featured, many=True).data,
        'offers': OfferSerializer(offers, many=True).data,
    }
    
    return Response(data)

@api_view(['GET'])
@permission_classes([AllowAny])
def get_featured_items(request):
    """ફીચર્ડ આઇટમ્સ મેળવો"""
    items = MenuItem.objects.filter(is_available=True).order_by('-rating')[:10]
    serializer = MenuItemSerializer(items, many=True)
    return Response(serializer.data)

@api_view(['GET'])
@permission_classes([AllowAny])
def get_offers(request):
    """એક્ટિવ ઓફર્સ મેળવો"""
    offers = Offer.objects.filter(
        is_active=True, 
        valid_to__gte=timezone.now()
    )
    serializer = OfferSerializer(offers, many=True)
    return Response(serializer.data)

@api_view(['GET'])
def search_menu(request):
    """મેનુ સર્ચ કરો"""
    query = request.query_params.get('q', '')
    items = MenuItem.objects.filter(
        Q(name__icontains=query) | 
        Q(description__icontains=query),
        is_available=True
    )[:20]
    serializer = MenuItemSerializer(items, many=True)
    return Response(serializer.data)

class ReviewViewSet(viewsets.ModelViewSet):
    """રિવ્યુ વ્યૂસેટ"""
    serializer_class = ReviewSerializer
    permission_classes = [IsAuthenticated]
    
    def get_queryset(self):
        return Review.objects.filter(menu_item_id=self.kwargs['menu_item_pk'])
    
    def perform_create(self, serializer):
        serializer.save(user=self.request.user)

@api_view(['GET'])
@permission_classes([AllowAny])
def get_menu_item_reviews(request, pk):
    """મેનુ આઇટમના રિવ્યુ મેળવો"""
    try:
        menu_item = MenuItem.objects.get(pk=pk)
        reviews = menu_item.reviews.all()
        serializer = ReviewSerializer(reviews, many=True)
        
        # રેટિંગ સ્ટેટ્સ
        rating_stats = {
            'average': menu_item.rating,
            'total': menu_item.reviews_count,
            'distribution': {
                '5': menu_item.reviews.filter(rating=5).count(),
                '4': menu_item.reviews.filter(rating=4).count(),
                '3': menu_item.reviews.filter(rating=3).count(),
                '2': menu_item.reviews.filter(rating=2).count(),
                '1': menu_item.reviews.filter(rating=1).count(),
            }
        }
        
        return Response({
            'reviews': serializer.data,
            'stats': rating_stats
        })
    except MenuItem.DoesNotExist:
        return Response({'error': 'Menu item not found'}, status=404)