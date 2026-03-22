from django.urls import path
from . import views

urlpatterns = [
    path('razorpay/create-order/', views.create_razorpay_order, name='create_razorpay_order'),
    path('razorpay/verify/', views.verify_payment, name='verify_payment'),
    path('razorpay/key/', views.get_razorpay_key, name='get_razorpay_key'),
]