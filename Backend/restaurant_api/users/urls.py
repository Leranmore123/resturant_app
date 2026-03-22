from django.urls import path
from . import views
from rest_framework_simplejwt.views import TokenRefreshView

urlpatterns = [
    # Auth endpoints
    path('register/', views.RegisterView.as_view(), name='register'),
    path('login/', views.login_view, name='login'),
    path('logout/', views.logout_view, name='logout'),
    path('profile/', views.get_profile, name='profile'),
    path('profile/update/', views.update_profile, name='update_profile'),
    path('token/refresh/', TokenRefreshView.as_view(), name='token_refresh'),
    
    # Loyalty endpoints
    path('loyalty/', views.get_loyalty, name='loyalty'),
    path('loyalty/rewards/', views.get_loyalty_rewards, name='loyalty_rewards'),
    path('loyalty/transactions/', views.get_loyalty_transactions, name='loyalty_transactions'),
    path('loyalty/redeem/', views.redeem_reward, name='redeem_reward'),
]