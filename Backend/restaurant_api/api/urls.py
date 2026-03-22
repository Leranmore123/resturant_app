from django.urls import path, include
from rest_framework.routers import DefaultRouter
from . import views

router = DefaultRouter()
router.register(r'categories', views.CategoryViewSet)
router.register(r'menu-items', views.MenuItemViewSet)

urlpatterns = [
    path('', include(router.urls)),
    path('home/', views.get_home_data, name='home'),
    path('featured/', views.get_featured_items, name='featured'),
    path('offers/', views.get_offers, name='offers'),
    path('search/', views.search_menu, name='search'),
    path('menu-items/<int:pk>/reviews/', views.get_menu_item_reviews, name='menu-item-reviews'),
]