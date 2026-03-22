from django.contrib import admin
from django.contrib.auth.admin import UserAdmin
from .models import User, LoyaltyProgram, LoyaltyReward, LoyaltyTransaction

@admin.register(User)
class CustomUserAdmin(UserAdmin):
    list_display = ['username', 'email', 'phone', 'role', 'is_verified', 'is_staff', 'date_joined']
    list_filter = ['role', 'is_verified', 'is_staff', 'is_active']
    search_fields = ['username', 'email', 'phone']
    
    fieldsets = UserAdmin.fieldsets + (
        ('Additional Info', {'fields': ('phone', 'address', 'profile_image', 'is_verified', 'role')}),
    )
    
    add_fieldsets = UserAdmin.add_fieldsets + (
        ('Additional Info', {
            'classes': ('wide',),
            'fields': ('phone', 'address', 'first_name', 'last_name', 'email', 'role'),
        }),
    )

@admin.register(LoyaltyProgram)
class LoyaltyProgramAdmin(admin.ModelAdmin):
    list_display = ['user', 'points', 'tier', 'total_spent', 'joined_at']
    list_filter = ['tier']
    search_fields = ['user__username', 'user__email']

@admin.register(LoyaltyReward)
class LoyaltyRewardAdmin(admin.ModelAdmin):
    list_display = ['name', 'points_required', 'discount_percentage', 'is_active']
    list_filter = ['is_active']
    search_fields = ['name']

@admin.register(LoyaltyTransaction)
class LoyaltyTransactionAdmin(admin.ModelAdmin):
    list_display = ['user', 'points', 'type', 'description', 'created_at']
    list_filter = ['type', 'created_at']
    search_fields = ['user__username', 'description']