from django.urls import path, include
from rest_framework.routers import DefaultRouter
from . import views

router = DefaultRouter()
router.register(r'inventory', views.InventoryViewSet, basename='inventory')

urlpatterns = [
    # Kitchen dashboard
    path('', views.kitchen_dashboard, name='kitchen-dashboard'),
    path('orders/', views.KitchenViewSet.as_view({'get': 'orders'}), name='kitchen-orders'),
    path('stats/', views.KitchenViewSet.as_view({'get': 'stats'}), name='kitchen-stats'),
    
    # Order status endpoints
    path('orders/pending/', views.KitchenViewSet.as_view({'get': 'pending'}), name='pending-orders'),
    path('orders/cooking/', views.KitchenViewSet.as_view({'get': 'cooking'}), name='cooking-orders'),
    path('orders/ready/', views.KitchenViewSet.as_view({'get': 'ready'}), name='ready-orders'),
    path('orders/history/', views.KitchenViewSet.as_view({'get': 'history'}), name='kitchen-history'),
    path('orders/<int:pk>/update-status/', views.KitchenViewSet.as_view({'post': 'update_status'}), name='update-order-status'),
    
    # Inventory endpoints
    path('inventory/', include(router.urls)),
    path('inventory/', views.inventory_management, name='inventory-management'),
    path('inventory/low-stock/', views.low_stock, name='low-stock'),
    path('inventory/transactions/', views.InventoryViewSet.as_view({'get': 'transactions'}), name='inventory-transactions'),
    
    # Daily summary
    path('daily-summary/', views.daily_summary, name='daily-summary'),
]