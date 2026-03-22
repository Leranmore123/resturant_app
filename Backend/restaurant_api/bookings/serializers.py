from rest_framework import serializers
from .models import Table, Booking

class TableSerializer(serializers.ModelSerializer):
    """ટેબલ સીરિયલાઇઝર"""
    class Meta:
        model = Table
        fields = ['id', 'table_number', 'capacity', 'location', 'is_available', 'description']

class BookingSerializer(serializers.ModelSerializer):
    """બુકિંગ સીરિયલાઇઝર"""
    table_details = TableSerializer(source='table', read_only=True)
    user_name = serializers.CharField(source='user.get_full_name', read_only=True)
    
    class Meta:
        model = Booking
        fields = ['id', 'user', 'user_name', 'table', 'table_details', 'booking_date',
                 'booking_time', 'number_of_guests', 'customer_name', 'customer_phone',
                 'customer_email', 'special_requests', 'status', 'created_at']
        read_only_fields = ['user', 'status']

class CreateBookingSerializer(serializers.ModelSerializer):
    """બુકિંગ બનાવવા માટેનું સીરિયલાઇઝર"""
    
    class Meta:
        model = Booking
        fields = ['table', 'booking_date', 'booking_time', 'number_of_guests',
                 'customer_name', 'customer_phone', 'customer_email', 'special_requests']
    
    def validate(self, data):
        """બુકિંગ વેલિડેટ કરો"""
        table = data['table']
        booking_date = data['booking_date']
        booking_time = data['booking_time']
        
        # ચેક કરો કે ટેબલ તે સમયે ઉપલબ્ધ છે કે નહીં
        if Booking.objects.filter(
            table=table,
            booking_date=booking_date,
            booking_time=booking_time,
            status__in=['pending', 'confirmed']
        ).exists():
            raise serializers.ValidationError("Table is already booked for this time")
        
        # ચેક કરો કે ટેબલની ક્ષમતા પૂરતી છે કે નહીં
        if data['number_of_guests'] > table.capacity:
            raise serializers.ValidationError(
                f"Table capacity is {table.capacity} guests"
            )
        
        return data
    
    def create(self, validated_data):
        validated_data['user'] = self.context['request'].user
        return super().create(validated_data)

class AvailableTableSerializer(serializers.Serializer):
    """ઉપલબ્ધ ટેબલો માટેનું સીરિયલાઇઝર"""
    date = serializers.DateField()
    time = serializers.TimeField()
    guests = serializers.IntegerField(min_value=1)