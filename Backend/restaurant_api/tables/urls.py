from django.urls import path, include
from rest_framework.routers import DefaultRouter
from . import views

router = DefaultRouter()
router.register(r'tables', views.TableViewSet)
router.register(r'orders', views.TableOrderViewSet)

urlpatterns = [
    path('', include(router.urls)),
    
    # Additional endpoints
    path('tables/<int:table_id>/orders/', views.TableViewSet.as_view({'post': 'create_order'}), name='table-create-order'),
   path('tables/<int:pk>/active-order/', views.TableViewSet.as_view({'get': 'active_order'}), name='table-active-order'),
    path('tables/<int:table_id>/update-status/', views.TableViewSet.as_view({'post': 'update_status'}), name='table-update-status'),
    path('tables/<int:table_id>/generate-qr/', views.TableViewSet.as_view({'get': 'generate_qr'}), name='table-generate-qr'),
    path('tables/<int:table_id>/reset/', views.TableViewSet.as_view({'post': 'reset_table'}), name='table-reset'),
    path('orders/<int:pk>/update-status/', views.TableOrderViewSet.as_view({'post': 'update_status'}), name='order-update-status'),
    path('orders/<int:pk>/cancel/', views.TableOrderViewSet.as_view({'post': 'cancel'}), name='order-cancel'),
    path('orders/active/', views.TableOrderViewSet.as_view({'get': 'active'}), name='orders-active'),
    path('scan-qr/', views.scan_qr, name='scan-qr'),
    path('summary/', views.table_summary, name='table-summary'),
    path('performance/', views.table_performance, name='table-performance'),
]