from django.shortcuts import render

# Create your views here.
from rest_framework import status, viewsets, permissions
from rest_framework.decorators import api_view, permission_classes, action
from rest_framework.response import Response
from rest_framework.permissions import IsAdminUser
from django.db import models  # ✅ આ લાઇન ઉમેરો
from django.db.models import Q, Sum, Count, Avg, F  # ✅ F અહીંથી ઇમ્પોર્ટ કરો
from django.utils import timezone
from datetime import timedelta, datetime
import csv
import json
from io import StringIO, BytesIO
from reportlab.pdfgen import canvas
from reportlab.lib.pagesizes import letter, A4
from reportlab.lib import colors
from reportlab.platypus import SimpleDocTemplate, Table, TableStyle, Paragraph
from reportlab.lib.styles import getSampleStyleSheet

from orders.models import Order
from api.models import MenuItem, Category
from tables.models import Table, TableOrder
from kitchen.models import InventoryItem, InventoryTransaction
from users.models import User
from .models import AdminActivity, SystemSetting, Report
from .serializers import (
    DashboardStatsSerializer, RevenueChartSerializer, TopItemsSerializer,
    CategoryStatsSerializer, OrderStatsSerializer, AdminActivitySerializer,
    SystemSettingSerializer, ReportSerializer
)
@api_view(['GET'])
@permission_classes([IsAdminUser])
def dashboard_stats(request):
    """ડેશબોર્ડ માટે મુખ્ય આંકડા"""
    serializer = DashboardStatsSerializer({})
    return Response(serializer.data)

# આ બધું દૂર કરો (લગભગ લાઇન 435 થી)
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAdminUser
from rest_framework.response import Response
from django.db.models import Sum, Count
from django.utils import timezone
from datetime import timedelta
from orders.models import Order
from tables.models import TableOrder

@api_view(['GET'])
@permission_classes([IsAdminUser])
def revenue_chart(request):
    """રેવન્યુ ચાર્ટ માટે ડેટા"""
    period = request.query_params.get('period', 'week')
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
        
        return Response({
            'labels': labels,
            'datasets': [{
                'data': data,
                'color': '#FF6B6B',
                'strokeWidth': 2
            }]
        })
    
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
        
        return Response({
            'labels': labels,
            'datasets': [{
                'data': data,
                'color': '#4ECDC4',
                'strokeWidth': 2
            }]
        })
    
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
        
        return Response({
            'labels': labels,
            'datasets': [{
                'data': data,
                'color': '#45B7D1',
                'strokeWidth': 2
            }]
        })
    
    return Response({
        'labels': [],
        'datasets': [{'data': []}]
    })

@api_view(['GET'])
@permission_classes([IsAdminUser])
def top_items(request):
    """ટોપ સેલિંગ આઇટમ્સ - સરળ વર્ઝન"""
    try:
        # બધી મેનુ આઇટમ લો
        items = MenuItem.objects.all()[:10]
        result = []
        
        for item in items:
            result.append({
                'id': item.id,
                'name': item.name,
                'category': item.category.name if item.category else 'Uncategorized',
                'order_count': 0,  # હમણાં માટે 0
                'revenue': 0,       # હમણાં માટે 0
                'image': item.image.url if item.image else None,
            })
        
        print("Top items result:", result)  # ડીબગ માટે
        return Response(result)  # સીધો લિસ્ટ રિટર્ન કરો
        
    except Exception as e:
        print("Top items error:", str(e))
        return Response({'error': str(e)}, status=500)

@api_view(['GET'])
@permission_classes([IsAdminUser])
def category_stats(request):
    """કેટેગરી વાઇઝ આંકડા - સરળ વર્ઝન"""
    try:
        categories = Category.objects.all()
        result = []
        
        for cat in categories:
            result.append({
                'id': cat.id,
                'name': cat.name,
                'item_count': cat.items.count(),
                'total_orders': 0,  # હમણાં માટે 0
            })
        
        print("Category stats result:", result)  # ડીબગ માટે
        return Response(result)  # સીધો લિસ્ટ રિટર્ન કરો
        
    except Exception as e:
        print("Category stats error:", str(e))
        return Response({'error': str(e)}, status=500)

@api_view(['GET'])
@permission_classes([IsAdminUser])
def order_stats(request):
    """ઓર્ડર સ્ટેટસ વાઇઝ આંકડા"""
    serializer = OrderStatsSerializer({})
    return Response(serializer.data)

@api_view(['GET', 'POST'])
@permission_classes([IsAdminUser])
def menu_management(request):
    """મેનુ મેનેજમેન્ટ"""
    if request.method == 'GET':
        items = MenuItem.objects.all().select_related('category')
        data = []
        for item in items:
            data.append({
                'id': item.id,
                'name': item.name,
                'category': item.category.name,
                'category_id': item.category.id,
                'description': item.description,
                'price': float(item.price),
                'image': request.build_absolute_uri(item.image.url) if item.image else None,
                'is_available': item.is_available,
                'is_vegetarian': item.is_vegetarian,
                'is_spicy': item.is_spicy,
                'preparation_time': item.preparation_time,
                'rating': float(item.rating),
                'reviews_count': item.reviews_count,
            })
        # ⚠️ આ લાઇન મહત્વની છે - ડેટા return કરો
        return Response(data)
    
    elif request.method == 'POST':
        # નવી આઇટમ ઉમેરો
        data = request.data
        
        # ડીબગ માટે પ્રિન્ટ કરો
        print("Received POST data:", data)
        
        try:
            category = Category.objects.get(id=data['category_id'])
            
            # બુલિયન વેલ્યુઝને યોગ્ય રીતે પાર્સ કરો
            is_available = data.get('is_available')
            if isinstance(is_available, str):
                is_available = is_available.lower() == 'true'
            
            is_vegetarian = data.get('is_vegetarian')
            if isinstance(is_vegetarian, str):
                is_vegetarian = is_vegetarian.lower() == 'true'
            
            is_spicy = data.get('is_spicy')
            if isinstance(is_spicy, str):
                is_spicy = is_spicy.lower() == 'true'
            
            item = MenuItem.objects.create(
                category=category,
                name=data['name'],
                description=data.get('description', ''),
                price=data['price'],
                is_available=is_available,
                is_vegetarian=is_vegetarian,
                is_spicy=is_spicy,
                preparation_time=data.get('preparation_time', 15),
            )
            
            # ઇમેજ અપલોડ
            if 'image' in request.FILES:
                item.image = request.FILES['image']
                item.save()
            
            # એક્ટિવિટી લોગ
            AdminActivity.objects.create(
                admin=request.user,
                action='create',
                model_name='MenuItem',
                object_id=item.id,
                details={'name': item.name}
            )
            
            return Response({
                'success': True,
                'message': 'Menu item created successfully',
                'id': item.id
            }, status=status.HTTP_201_CREATED)
            
        except Category.DoesNotExist:
            return Response({
                'success': False,
                'error': 'Category not found'
            }, status=status.HTTP_400_BAD_REQUEST)
        
        except Exception as e:
            return Response({
                'success': False,
                'error': str(e)
            }, status=status.HTTP_400_BAD_REQUEST)
@api_view(['PUT', 'DELETE'])
@permission_classes([IsAdminUser])
def menu_item_detail(request, item_id):
    """સિંગલ મેનુ આઇટમ મેનેજમેન્ટ"""
    try:
        item = MenuItem.objects.get(id=item_id)
    except MenuItem.DoesNotExist:
        return Response({'error': 'Item not found'}, status=status.HTTP_404_NOT_FOUND)
    
    if request.method == 'PUT':
        # આઇટમ અપડેટ કરો
        data = request.data
        
        print("=" * 50)
        print("UPDATE Request Data:", data)
        print("=" * 50)
        
        # બુલિયન વેલ્યુઝને યોગ્ય રીતે પાર્સ કરો
        if 'is_available' in data:
            val = data['is_available']
            if isinstance(val, str):
                item.is_available = val.lower() == 'true'
            else:
                item.is_available = bool(val)
        
        if 'is_vegetarian' in data:
            val = data['is_vegetarian']
            if isinstance(val, str):
                item.is_vegetarian = val.lower() == 'true'
            else:
                item.is_vegetarian = bool(val)
        
        if 'is_spicy' in data:
            val = data['is_spicy']
            if isinstance(val, str):
                item.is_spicy = val.lower() == 'true'
            else:
                item.is_spicy = bool(val)
        
        # અન્ય ફીલ્ડ્સ અપડેટ કરો
        item.name = data.get('name', item.name)
        item.description = data.get('description', item.description)
        
        if 'price' in data:
            try:
                item.price = float(data['price'])
            except (ValueError, TypeError):
                pass
        
        if 'preparation_time' in data:
            try:
                item.preparation_time = int(data['preparation_time'])
            except (ValueError, TypeError):
                pass
        
        if 'category_id' in data:
            try:
                item.category = Category.objects.get(id=data['category_id'])
            except (Category.DoesNotExist, ValueError):
                pass
        
        if 'image' in request.FILES:
            item.image = request.FILES['image']
        
        item.save()
        
        # એક્ટિવિટી લોગ
        AdminActivity.objects.create(
            admin=request.user,
            action='update',
            model_name='MenuItem',
            object_id=item.id,
            details={'name': item.name}
        )
        
        return Response({
            'success': True,
            'message': 'Menu item updated successfully',
            'item': {
                'id': item.id,
                'name': item.name,
                'is_available': item.is_available,
                'is_vegetarian': item.is_vegetarian,
                'is_spicy': item.is_spicy,
            }
        })
    
    elif request.method == 'DELETE':
        # આઇટમ ડિલીટ કરો
        name = item.name
        item.delete()
        
        # એક્ટિવિટી લોગ
        AdminActivity.objects.create(
            admin=request.user,
            action='delete',
            model_name='MenuItem',
            details={'name': name}
        )
        
        return Response({
            'success': True,
            'message': 'Menu item deleted successfully'
        })

@api_view(['GET', 'POST'])
@permission_classes([IsAdminUser])
def table_management(request):
    """ટેબલ મેનેજમેન્ટ"""
    if request.method == 'GET':
        tables = Table.objects.all()
        data = []
        for table in tables:
            data.append({
                'id': table.id,
                'table_number': table.table_number,
                'capacity': table.capacity,
                'location': table.location,
                'status': table.status,
                'qr_code': request.build_absolute_uri(table.qr_code.url) if table.qr_code else None,
                'created_at': table.created_at,
            })
        return Response(data)
    
    elif request.method == 'POST':
        # નવું ટેબલ ઉમેરો
        data = request.data
        
        table = Table.objects.create(
            table_number=data['table_number'],
            capacity=data['capacity'],
            location=data.get('location', 'indoor'),
            status=data.get('status', 'available')
        )
        
        # એક્ટિવિટી લોગ
        AdminActivity.objects.create(
            admin=request.user,
            action='create',
            model_name='Table',
            object_id=table.id,
            details={'table_number': table.table_number}
        )
        
        return Response({
            'success': True,
            'message': 'Table created successfully',
            'id': table.id,
            'qr_code': request.build_absolute_uri(table.qr_code.url) if table.qr_code else None
        }, status=status.HTTP_201_CREATED)

@api_view(['PUT', 'DELETE'])
@permission_classes([IsAdminUser])
def table_detail(request, table_id):
    """સિંગલ ટેબલ મેનેજમેન્ટ"""
    try:
        table = Table.objects.get(id=table_id)
    except Table.DoesNotExist:
        return Response({'error': 'Table not found'}, status=status.HTTP_404_NOT_FOUND)
    
    if request.method == 'PUT':
        # ટેબલ અપડેટ કરો
        data = request.data
        
        table.table_number = data.get('table_number', table.table_number)
        table.capacity = data.get('capacity', table.capacity)
        table.location = data.get('location', table.location)
        table.status = data.get('status', table.status)
        table.save()
        
        # એક્ટિવિટી લોગ
        AdminActivity.objects.create(
            admin=request.user,
            action='update',
            model_name='Table',
            object_id=table.id,
            details={'table_number': table.table_number}
        )
        
        return Response({
            'success': True,
            'message': 'Table updated successfully'
        })
    
    elif request.method == 'DELETE':
        # ટેબલ ડિલીટ કરો
        table_number = table.table_number
        table.delete()
        
        # એક્ટિવિટી લોગ
        AdminActivity.objects.create(
            admin=request.user,
            action='delete',
            model_name='Table',
            details={'table_number': table_number}
        )
        
        return Response({
            'success': True,
            'message': 'Table deleted successfully'
        })

@api_view(['GET', 'POST'])
@permission_classes([IsAdminUser])
def inventory_management(request):
    """ઇન્વેન્ટરી મેનેજમેન્ટ"""
    try:
        if request.method == 'GET':
            items = InventoryItem.objects.all()
            data = []
            for item in items:
                data.append({
                    'id': item.id,
                    'name': item.name,
                    'quantity': float(item.quantity),
                    'unit': item.unit,
                    'min_quantity': float(item.min_quantity),
                    'current_quantity': float(item.current_quantity),
                    'is_low': item.current_quantity <= item.min_quantity,
                    'last_updated': item.last_updated,
                })
            return Response(data)
        
        elif request.method == 'POST':
            # નવી ઇન્વેન્ટરી આઇટમ ઉમેરો
            data = request.data
            
            item = InventoryItem.objects.create(
                name=data['name'],
                quantity=data['quantity'],
                unit=data['unit'],
                min_quantity=data['min_quantity'],
                current_quantity=data['quantity']
            )
            
            return Response({
                'success': True,
                'message': 'Inventory item created successfully',
                'id': item.id
            }, status=status.HTTP_201_CREATED)
    except Exception as e:
        print("Inventory management error:", str(e))
        return Response({
            'error': str(e)
        }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

@api_view(['POST'])
@permission_classes([IsAdminUser])
def update_inventory(request, item_id):
    """ઇન્વેન્ટરી અપડેટ કરો"""
    try:
        item = InventoryItem.objects.get(id=item_id)
    except InventoryItem.DoesNotExist:
        return Response({'error': 'Item not found'}, status=status.HTTP_404_NOT_FOUND)
    
    data = request.data
    quantity = float(data['quantity'])
    action_type = data['type']
    notes = data.get('notes', '')
    
    # ઇન્વેન્ટરી અપડેટ
    if action_type == 'add':
        item.current_quantity += quantity
    elif action_type == 'remove':
        if item.current_quantity < quantity:
            return Response({
                'error': f'Insufficient stock. Available: {item.current_quantity} {item.unit}'
            }, status=status.HTTP_400_BAD_REQUEST)
        item.current_quantity -= quantity
    elif action_type == 'adjust':
        item.current_quantity = quantity
    
    item.save()
    
    # ટ્રાન્ઝેક્શન રેકોર્ડ
    transaction = InventoryTransaction.objects.create(
        item=item,
        quantity=quantity,
        type=action_type,
        notes=notes
    )
    
    return Response({
        'success': True,
        'message': 'Inventory updated successfully',
        'current_quantity': float(item.current_quantity)
    })

@api_view(['GET'])
@permission_classes([IsAdminUser])
def low_stock(request):
    """લો સ્ટોક આઇટમ્સ"""
    try:
        # F('min_quantity') નો ઉપયોગ કરો - હવે F ઇમ્પોર્ટ થઈ ગયું છે
        items = InventoryItem.objects.filter(current_quantity__lte=F('min_quantity'))
        data = []
        for item in items:
            data.append({
                'id': item.id,
                'name': item.name,
                'current_quantity': float(item.current_quantity),
                'min_quantity': float(item.min_quantity),
                'unit': item.unit,
                'shortage': float(item.min_quantity - item.current_quantity)
            })
        return Response(data)
    except Exception as e:
        print("Low stock error:", str(e))
        return Response({
            'error': str(e)
        }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)
@api_view(['GET'])
@permission_classes([IsAdminUser])
def all_orders(request):
    """બધા ઓર્ડર જુઓ"""
    # ડિલિવરી ઓર્ડર
    delivery_orders = Order.objects.all().select_related('user').order_by('-created_at')
    delivery_data = []
    for order in delivery_orders:
        delivery_data.append({
            'id': order.id,
            'order_number': order.order_number,
            'type': 'delivery',
            'customer': order.user.username,
            'total': float(order.grand_total),
            'status': order.order_status,
            'payment_status': order.payment_status,
            'created_at': order.created_at,
        })
    
    # ડાઇન-ઇન ઓર્ડર
    dine_orders = TableOrder.objects.all().select_related('table', 'waiter').order_by('-created_at')
    dine_data = []
    for order in dine_orders:
        dine_data.append({
            'id': order.id,
            'order_number': order.order_number,
            'type': 'dine-in',
            'table': order.table.table_number,
            'waiter': order.waiter.username if order.waiter else None,
            'total': float(order.grand_total),
            'status': order.order_status,
            'payment_status': order.payment_status,
            'created_at': order.created_at,
        })
    
    return Response({
        'delivery_orders': delivery_data,
        'dine_in_orders': dine_data,
        'total': len(delivery_data) + len(dine_data)
    })

@api_view(['GET'])
@permission_classes([IsAdminUser])
def order_detail(request, order_id, order_type):
    """ઓર્ડરની વિગતો"""
    if order_type == 'delivery':
        try:
            order = Order.objects.get(id=order_id)
            items = []
            for item in order.items.all():
                items.append({
                    'id': item.id,
                    'name': item.menu_item.name,
                    'quantity': item.quantity,
                    'price': float(item.unit_price),
                    'total': float(item.total_price),
                    'special_requests': item.special_requests,
                })
            
            return Response({
                'id': order.id,
                'order_number': order.order_number,
                'type': 'delivery',
                'customer': {
                    'name': order.user.username,
                    'email': order.user.email,
                    'phone': order.user.phone,
                    'address': order.delivery_address,
                },
                'items': items,
                'subtotal': float(order.subtotal),
                'tax': float(order.tax_amount),
                'delivery_charge': float(order.delivery_charge),
                'total': float(order.grand_total),
                'status': order.order_status,
                'payment_status': order.payment_status,
                'payment_method': order.payment_method,
                'created_at': order.created_at,
            })
        except Order.DoesNotExist:
            return Response({'error': 'Order not found'}, status=404)
    
    elif order_type == 'dine-in':
        try:
            order = TableOrder.objects.get(id=order_id)
            items = []
            for item in order.items.all():
                items.append({
                    'id': item.id,
                    'name': item.menu_item.name,
                    'quantity': item.quantity,
                    'price': float(item.unit_price),
                    'total': float(item.total_price),
                    'status': item.status,
                    'special_requests': item.special_requests,
                })
            
            return Response({
                'id': order.id,
                'order_number': order.order_number,
                'type': 'dine-in',
                'table': order.table.table_number,
                'waiter': order.waiter.username if order.waiter else None,
                'customer_name': order.customer_name,
                'customer_count': order.customer_count,
                'items': items,
                'subtotal': float(order.subtotal),
                'tax': float(order.tax_amount),
                'total': float(order.grand_total),
                'status': order.order_status,
                'payment_status': order.payment_status,
                'payment_method': order.payment_method,
                'created_at': order.created_at,
            })
        except TableOrder.DoesNotExist:
            return Response({'error': 'Order not found'}, status=404)
    
    return Response({'error': 'Invalid order type'}, status=400)

@api_view(['GET'])
@permission_classes([IsAdminUser])
def user_management(request):
    """યુઝર મેનેજમેન્ટ"""
    users = User.objects.all().order_by('-date_joined')
    data = []
    for user in users:
        data.append({
            'id': user.id,
            'username': user.username,
            'email': user.email,
            'phone': user.phone,
            'first_name': user.first_name,
            'last_name': user.last_name,
            'role': user.role,
            'is_active': user.is_active,
            'is_staff': user.is_staff,
            'date_joined': user.date_joined,
            'last_login': user.last_login,
            'profile_image': user.profile_image.url if user.profile_image else None,
        })
    return Response(data)

@api_view(['PUT'])
@permission_classes([IsAdminUser])
def update_user_role(request, user_id):
    """યુઝર રોલ અપડેટ કરો"""
    try:
        user = User.objects.get(id=user_id)
    except User.DoesNotExist:
        return Response({'error': 'User not found'}, status=404)
    
    role = request.data.get('role')
    if role not in ['admin', 'kitchen', 'waiter', 'customer']:
        return Response({'error': 'Invalid role'}, status=400)
    
    user.role = role
    user.is_staff = (role == 'admin')
    user.is_superuser = (role == 'admin')
    user.save()
    
    return Response({
        'success': True,
        'message': f'User role updated to {role}'
    })

@api_view(['GET'])
@permission_classes([IsAdminUser])
def admin_activities(request):
    """એડમિન એક્ટિવિટી લોગ"""
    activities = AdminActivity.objects.all()[:50]
    serializer = AdminActivitySerializer(activities, many=True)
    return Response(serializer.data)

@api_view(['GET', 'POST'])
@permission_classes([IsAdminUser])
def system_settings(request):
    """સિસ્ટમ સેટિંગ્સ"""
    if request.method == 'GET':
        settings = SystemSetting.objects.all()
        serializer = SystemSettingSerializer(settings, many=True)
        return Response(serializer.data)
    
    elif request.method == 'POST':
        key = request.data.get('key')
        value = request.data.get('value')
        description = request.data.get('description', '')
        
        setting, created = SystemSetting.objects.update_or_create(
            key=key,
            defaults={'value': value, 'description': description}
        )
        
        serializer = SystemSettingSerializer(setting)
        return Response(serializer.data)

@api_view(['POST'])
@permission_classes([IsAdminUser])
def generate_report(request):
    """રિપોર્ટ જનરેટ કરો"""
    report_type = request.data.get('report_type', 'daily')
    date_from = request.data.get('date_from')
    date_to = request.data.get('date_to')
    
    if not date_from or not date_to:
        today = timezone.now().date()
        if report_type == 'daily':
            date_from = today
            date_to = today
        elif report_type == 'weekly':
            date_from = today - timedelta(days=7)
            date_to = today
        elif report_type == 'monthly':
            date_from = today - timedelta(days=30)
            date_to = today
    
    # ડેટા એકત્ર કરો
    orders = Order.objects.filter(created_at__date__range=[date_from, date_to])
    table_orders = TableOrder.objects.filter(created_at__date__range=[date_from, date_to])
    
    report_data = {
        'period': {
            'from': date_from,
            'to': date_to,
        },
        'summary': {
            'total_orders': orders.count() + table_orders.count(),
            'total_revenue': float(
                orders.aggregate(Sum('grand_total'))['grand_total__sum'] or 0
            ) + float(
                table_orders.filter(payment_status='completed').aggregate(Sum('grand_total'))['grand_total__sum'] or 0
            ),
            'average_order_value': 0,
        },
        'orders_by_status': {},
        'top_items': [],
    }
    
    # રિપોર્ટ સેવ કરો
    report = Report.objects.create(
        generated_by=request.user,
        report_type=report_type,
        date_from=date_from,
        date_to=date_to,
        data=report_data
    )
    
    serializer = ReportSerializer(report)
    return Response(serializer.data)

@api_view(['GET'])
@permission_classes([IsAdminUser])
def export_report(request, report_id, format='csv'):
    """રિપોર્ટ એક્સપોર્ટ કરો"""
    try:
        report = Report.objects.get(id=report_id)
    except Report.DoesNotExist:
        return Response({'error': 'Report not found'}, status=404)
    
    if format == 'csv':
        # CSV જનરેટ કરો
        output = StringIO()
        writer = csv.writer(output)
        
        writer.writerow(['Report Type', report.report_type])
        writer.writerow(['Date From', report.date_from])
        writer.writerow(['Date To', report.date_to])
        writer.writerow([])
        writer.writerow(['Metric', 'Value'])
        
        for key, value in report.data.get('summary', {}).items():
            writer.writerow([key, value])
        
        response = HttpResponse(output.getvalue(), content_type='text/csv')
        response['Content-Disposition'] = f'attachment; filename=report_{report_id}.csv'
        return response
    
    elif format == 'pdf':
        # PDF જનરેટ કરો
        buffer = BytesIO()
        doc = SimpleDocTemplate(buffer, pagesize=A4)
        styles = getSampleStyleSheet()
        elements = []
        
        elements.append(Paragraph(f"Report: {report.report_type}", styles['Title']))
        elements.append(Paragraph(f"Period: {report.date_from} to {report.date_to}", styles['Normal']))
        
        # ટેબલ બનાવો
        data = [['Metric', 'Value']]
        for key, value in report.data.get('summary', {}).items():
            data.append([key, str(value)])
        
        table = Table(data)
        table.setStyle(TableStyle([
            ('BACKGROUND', (0, 0), (-1, 0), colors.grey),
            ('TEXTCOLOR', (0, 0), (-1, 0), colors.whitesmoke),
            ('ALIGN', (0, 0), (-1, -1), 'CENTER'),
            ('FONTNAME', (0, 0), (-1, 0), 'Helvetica-Bold'),
            ('FONTSIZE', (0, 0), (-1, 0), 14),
            ('BOTTOMPADDING', (0, 0), (-1, 0), 12),
            ('BACKGROUND', (0, 1), (-1, -1), colors.beige),
            ('GRID', (0, 0), (-1, -1), 1, colors.black)
        ]))
        
        elements.append(table)
        doc.build(elements)
        
        buffer.seek(0)
        response = HttpResponse(buffer, content_type='application/pdf')
        response['Content-Disposition'] = f'attachment; filename=report_{report_id}.pdf'
        return response
    
    return Response({'error': 'Invalid format'}, status=400)