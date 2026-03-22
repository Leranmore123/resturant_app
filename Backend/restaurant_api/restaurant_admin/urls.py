from django.urls import path
from . import views

urlpatterns = [
    # Dashboard
    path('dashboard/stats/', views.dashboard_stats, name='admin-dashboard-stats'),
    path('dashboard/revenue-chart/', views.revenue_chart, name='admin-revenue-chart'),
    path('dashboard/top-items/', views.top_items, name='admin-top-items'),
    path('dashboard/category-stats/', views.category_stats, name='admin-category-stats'),
    path('dashboard/order-stats/', views.order_stats, name='admin-order-stats'),
    
    # Menu Management
    path('menu/', views.menu_management, name='admin-menu'),
    path('menu/<int:item_id>/', views.menu_item_detail, name='admin-menu-detail'),
    
    # Table Management
    path('tables/', views.table_management, name='admin-tables'),
    path('tables/<int:table_id>/', views.table_detail, name='admin-table-detail'),
    
    # Inventory Management
    path('inventory/', views.inventory_management, name='admin-inventory'),
    path('inventory/low-stock/', views.low_stock, name='admin-low-stock'),
    path('inventory/<int:item_id>/update/', views.update_inventory, name='admin-update-inventory'),
    
    # Orders
    path('orders/', views.all_orders, name='admin-orders'),
    path('orders/<str:order_type>/<int:order_id>/', views.order_detail, name='admin-order-detail'),
    
    # Users
    path('users/', views.user_management, name='admin-users'),
    path('users/<int:user_id>/update-role/', views.update_user_role, name='admin-update-user-role'),
    
    # Admin Activities
    path('activities/', views.admin_activities, name='admin-activities'),
    
    # Settings
    path('settings/', views.system_settings, name='admin-settings'),
    
    # Reports
    path('reports/generate/', views.generate_report, name='admin-generate-report'),
    path('reports/<int:report_id>/export/<str:format>/', views.export_report, name='admin-export-report'),
]