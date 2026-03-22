from django.shortcuts import render

# Create your views here.
from rest_framework import viewsets, status, permissions
from rest_framework.decorators import action
from rest_framework.response import Response
from django.utils import timezone
from datetime import datetime, timedelta
from .models import Table, Booking
from .serializers import TableSerializer, BookingSerializer, CreateBookingSerializer, AvailableTableSerializer

class TableViewSet(viewsets.ModelViewSet):
    """ટેબલ વ્યૂસેટ"""
    queryset = Table.objects.filter(is_available=True)
    serializer_class = TableSerializer
    permission_classes = [permissions.IsAuthenticated]
    
    @action(detail=False, methods=['get'])
    def available(self, request):
        """ઉપલબ્ધ ટેબલો શોધો"""
        serializer = AvailableTableSerializer(data=request.query_params)
        if not serializer.is_valid():
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
        
        date = serializer.validated_data['date']
        time = serializer.validated_data['time']
        guests = serializer.validated_data['guests']
        
        # તે સમયે બુક થયેલા ટેબલો
        booked_tables = Booking.objects.filter(
            booking_date=date,
            booking_time=time,
            status__in=['pending', 'confirmed']
        ).values_list('table_id', flat=True)
        
        # ઉપલબ્ધ ટેબલો
        available_tables = Table.objects.filter(
            is_available=True,
            capacity__gte=guests
        ).exclude(id__in=booked_tables)
        
        serializer = TableSerializer(available_tables, many=True)
        return Response(serializer.data)

class BookingViewSet(viewsets.ModelViewSet):
    """બુકિંગ વ્યૂસેટ"""
    permission_classes = [permissions.IsAuthenticated]
    
    def get_queryset(self):
        """યુઝરના બુકિંગ જ બતાવો"""
        return Booking.objects.filter(user=self.request.user)
    
    def get_serializer_class(self):
        if self.action == 'create':
            return CreateBookingSerializer
        return BookingSerializer
    
    @action(detail=True, methods=['post'])
    def cancel(self, request, pk=None):
        """બુકિંગ કેન્સલ કરો"""
        booking = self.get_object()
        
        if booking.status in ['pending', 'confirmed']:
            booking.status = 'cancelled'
            booking.save()
            return Response({
                'success': True,
                'message': 'Booking cancelled successfully'
            })
        else:
            return Response({
                'success': False,
                'message': 'Booking cannot be cancelled'
            }, status=status.HTTP_400_BAD_REQUEST)
    
    @action(detail=False, methods=['get'])
    def upcoming(self, request):
        """આગામી બુકિંગ મેળવો"""
        today = timezone.now().date()
        bookings = self.get_queryset().filter(
            booking_date__gte=today,
            status__in=['pending', 'confirmed']
        ).order_by('booking_date', 'booking_time')
        
        serializer = self.get_serializer(bookings, many=True)
        return Response(serializer.data)
    
    @action(detail=False, methods=['get'])
    def history(self, request):
        """બુકિંગ હિસ્ટ્રી મેળવો"""
        bookings = self.get_queryset().filter(
            status__in=['completed', 'cancelled', 'no_show']
        ).order_by('-booking_date')
        
        serializer = self.get_serializer(bookings, many=True)
        return Response(serializer.data)