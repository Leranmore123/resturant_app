from rest_framework import serializers
from django.contrib.auth import get_user_model
from django.db.models import Sum, Count, Avg, F
from django.utils import timezone
from datetime import timedelta
from orders.models import Order
from api.models import MenuItem, Category
from tables.models import Table, TableOrder
from kitchen.models import InventoryItem, InventoryTransaction
from users.models import User
from .models import AdminActivity, SystemSetting, Report

User = get_user_model()

class DashboardStatsSerializer(serializers.Serializer):
    """ડેશબોર્ડ સ્ટેટ્સ સીરિયલાઇઝર"""
    
    def to_representation(self, instance):
        today = timezone.now().date()
        week_ago = today - timedelta(days=7)
        
        # આજના ડેટા
        today_orders = Order.objects.filter(created_at__date=today).count()
        today_table_orders = TableOrder.objects.filter(created_at__date=today).count()
        today_revenue = (
            Order.objects.filter(created_at__date=today).aggregate(Sum('grand_total'))['grand_total__sum'] or 0
        ) + (
            TableOrder.objects.filter(created_at__date=today, payment_status='completed').aggregate(Sum('grand_total'))['grand_total__sum'] or 0
        )
        
        # વીકલી ડેટા
        weekly_orders = Order.objects.filter(created_at__date__gte=week_ago).count()
        weekly_revenue = (
            Order.objects.filter(created_at__date__gte=week_ago).aggregate(Sum('grand_total'))['grand_total__sum'] or 0
        ) + (
            TableOrder.objects.filter(created_at__date__gte=week_ago, payment_status='completed').aggregate(Sum('grand_total'))['grand_total__sum'] or 0
        )
        
        return {
            'today': {
                'orders': today_orders + today_table_orders,
                'revenue': float(today_revenue),
                'customers': User.objects.filter(date_joined__date=today).count(),
            },
            'weekly': {
                'orders': weekly_orders,
                'revenue': float(weekly_revenue),
                'growth': 15.5,  # ગ્રોથ પર્સેન્ટેજ
            },
            'total': {
                'users': User.objects.count(),
                'menu_items': MenuItem.objects.count(),
                'tables': Table.objects.count(),
                'orders': Order.objects.count() + TableOrder.objects.count(),
            }
        }

class RevenueChartSerializer(serializers.Serializer):
    """રેવન્યુ ચાર્ટ સીરિયલાઇઝર"""
    
    def to_representation(self, instance):
        period = self.context.get('period', 'week')
        today = timezone.now().date()
        
        if period == 'week':
            days = 7
            labels = []
            data = []
            for i in range(days-1, -1, -1):
                date = today - timedelta(days=i)
                labels.append(date.strftime('%a'))
                
                daily_revenue = (
                    Order.objects.filter(created_at__date=date).aggregate(Sum('grand_total'))['grand_total__sum'] or 0
                ) + (
                    TableOrder.objects.filter(created_at__date=date, payment_status='completed').aggregate(Sum('grand_total'))['grand_total__sum'] or 0
                )
                data.append(float(daily_revenue))
            
            return {
                'labels': labels,
                'datasets': [{
                    'data': data,
                    'color': '#FF6B6B',
                    'strokeWidth': 2
                }]
            }
        
        elif period == 'month':
            weeks = 4
            labels = ['Week 1', 'Week 2', 'Week 3', 'Week 4']
            data = []
            for i in range(weeks):
                start = today - timedelta(days=(weeks-i)*7)
                end = start + timedelta(days=7)
                weekly_revenue = (
                    Order.objects.filter(created_at__date__range=[start, end]).aggregate(Sum('grand_total'))['grand_total__sum'] or 0
                ) + (
                    TableOrder.objects.filter(created_at__date__range=[start, end], payment_status='completed').aggregate(Sum('grand_total'))['grand_total__sum'] or 0
                )
                data.append(float(weekly_revenue))
            
            return {
                'labels': labels,
                'datasets': [{
                    'data': data,
                    'color': '#4ECDC4',
                    'strokeWidth': 2
                }]
            }
        
        elif period == 'year':
            months = 12
            labels = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
            data = []
            for i in range(months):
                month = today.month - i
                year = today.year
                if month <= 0:
                    month += 12
                    year -= 1
                
                monthly_revenue = (
                    Order.objects.filter(created_at__year=year, created_at__month=month).aggregate(Sum('grand_total'))['grand_total__sum'] or 0
                ) + (
                    TableOrder.objects.filter(created_at__year=year, created_at__month=month, payment_status='completed').aggregate(Sum('grand_total'))['grand_total__sum'] or 0
                )
                data.insert(0, float(monthly_revenue))
            
            return {
                'labels': labels,
                'datasets': [{
                    'data': data,
                    'color': '#45B7D1',
                    'strokeWidth': 2
                }]
            }
        
        return {
            'labels': [],
            'datasets': [{'data': []}]
        }

class TopItemsSerializer(serializers.Serializer):
    """ટોપ સેલિંગ આઇટમ્સ સીરિયલાઇઝર"""
    
    def to_representation(self, instance):
        try:
            from django.db.models import Count, Sum, F
            
            # બધી મેનુ આઇટમ લો
            items = MenuItem.objects.all()[:10]
            
            result = []
            for item in items:
                # દરેક આઇટમ માટે ઓર્ડર કાઉન્ટ ગણો
                order_count = item.orderitem_set.count() + item.tableorderitem_set.count()
                revenue = (
                    item.orderitem_set.aggregate(total=Sum(F('quantity') * F('unit_price')))['total'] or 0
                ) + (
                    item.tableorderitem_set.aggregate(total=Sum(F('quantity') * F('unit_price')))['total'] or 0
                )
                
                result.append({
                    'id': item.id,
                    'name': item.name,
                    'category': item.category.name if item.category else 'Uncategorized',
                    'order_count': order_count,
                    'revenue': float(revenue),
                    'image': item.image.url if item.image else None,
                })
            
            # order_count પ્રમાણે સૉર્ટ કરો
            result.sort(key=lambda x: x['order_count'], reverse=True)
            
            return result  # ✅ ફક્ત લિસ્ટ return કરો
        except Exception as e:
            print("TopItemsSerializer error:", str(e))
            return []  # એરર આવે તો ખાલી લિસ્ટ return કરો

class CategoryStatsSerializer(serializers.Serializer):
    """કેટેગરી સ્ટેટ્સ સીરિયલાઇઝર"""
    
    def to_representation(self, instance):
        try:
            categories = Category.objects.all()
            
            result = []
            for cat in categories:
                # દરેક કેટેગરી માટે આઇટમ કાઉન્ટ અને ઓર્ડર કાઉન્ટ ગણો
                item_count = cat.items.count()
                
                # આ કેટેગરીની બધી આઇટમના ઓર્ડર ગણો
                order_count = 0
                for item in cat.items.all():
                    order_count += item.orderitem_set.count() + item.tableorderitem_set.count()
                
                result.append({
                    'id': cat.id,
                    'name': cat.name,
                    'item_count': item_count,
                    'total_orders': order_count,
                })
            
            return result  # ✅ ફક્ત લિસ્ટ return કરો
        except Exception as e:
            print("CategoryStatsSerializer error:", str(e))
            return []  # એરર આવે તો ખાલી લિસ્ટ return કરો

class OrderStatsSerializer(serializers.Serializer):
    """ઓર્ડર સ્ટેટ્સ સીરિયલાઇઝર"""
    
    def to_representation(self, instance):
        status_choices = ['pending', 'confirmed', 'preparing', 'ready', 'delivered', 'cancelled']
        result = {}
        
        for status in status_choices:
            delivery_count = Order.objects.filter(order_status=status).count()
            dinein_count = TableOrder.objects.filter(order_status=status).count()
            result[status] = delivery_count + dinein_count
        
        return result  # ✅ ઑબ્જેક્ટ return કરો

class AdminActivitySerializer(serializers.ModelSerializer):
    """એડમિન એક્ટિવિટી સીરિયલાઇઝર"""
    admin_name = serializers.CharField(source='admin.username', read_only=True)
    
    class Meta:
        model = AdminActivity
        fields = ['id', 'admin', 'admin_name', 'action', 'model_name', 
                 'object_id', 'details', 'ip_address', 'created_at']

class SystemSettingSerializer(serializers.ModelSerializer):
    class Meta:
        model = SystemSetting
        fields = ['id', 'key', 'value', 'description', 'updated_at']

class ReportSerializer(serializers.ModelSerializer):
    generated_by_name = serializers.CharField(source='generated_by.username', read_only=True)
    
    class Meta:
        model = Report
        fields = ['id', 'generated_by', 'generated_by_name', 'report_type',
                 'date_from', 'date_to', 'file', 'data', 'created_at']