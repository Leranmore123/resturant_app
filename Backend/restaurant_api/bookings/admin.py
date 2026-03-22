from django.contrib import admin

# Register your models here.
from django.contrib import admin
from .models import Table, Booking

@admin.register(Table)
class TableAdmin(admin.ModelAdmin):
    list_display = ['table_number', 'capacity', 'location', 'is_available']
    list_filter = ['location', 'is_available']
    search_fields = ['table_number']
    list_editable = ['is_available']

@admin.register(Booking)
class BookingAdmin(admin.ModelAdmin):
    list_display = ['customer_name', 'table', 'booking_date', 'booking_time', 
                   'number_of_guests', 'status', 'created_at']
    list_filter = ['status', 'booking_date']
    search_fields = ['customer_name', 'customer_phone', 'customer_email']
    date_hierarchy = 'booking_date'
    
    fieldsets = (
        ('Customer Info', {
            'fields': ('user', 'customer_name', 'customer_phone', 'customer_email')
        }),
        ('Booking Details', {
            'fields': ('table', 'booking_date', 'booking_time', 'number_of_guests')
        }),
        ('Status', {
            'fields': ('status', 'special_requests')
        }),
    )