import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  FlatList,
  RefreshControl,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { COLORS, SIZES, FONTS, SHADOWS } from '../../constants/theme';
import { useRouter } from 'expo-router';
import { ordersAPI } from '../../api/orders';
import { useAuth } from '../../context/AuthContext';
import DateTimePicker from '@react-native-community/datetimepicker';

export default function DailyOrdersScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [summary, setSummary] = useState({
    totalOrders: 0,
    totalAmount: 0,
    completedOrders: 0,
    cancelledOrders: 0,
  });

  useEffect(() => {
    loadOrders();
  }, [selectedDate]);

  const loadOrders = async () => {
    setLoading(true);
    try {
      // બધા ઓર્ડર મેળવો
      const data = await ordersAPI.getOrders();
      
      // સિલેક્ટેડ ડેટ પ્રમાણે ફિલ્ટર કરો
      const filteredOrders = data.filter(order => {
        const orderDate = new Date(order.created_at).toDateString();
        const selectedDateStr = selectedDate.toDateString();
        return orderDate === selectedDateStr;
      });
      
      setOrders(filteredOrders);
      
      // સમરી કેલ્ક્યુલેટ કરો
      const total = filteredOrders.reduce((sum, order) => sum + (order.grand_total || 0), 0);
      const completed = filteredOrders.filter(o => o.order_status === 'delivered').length;
      const cancelled = filteredOrders.filter(o => o.order_status === 'cancelled').length;
      
      setSummary({
        totalOrders: filteredOrders.length,
        totalAmount: total,
        completedOrders: completed,
        cancelledOrders: cancelled,
      });
      
    } catch (error) {
      console.error('Error loading orders:', error);
      Alert.alert('Error', 'Failed to load orders');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    loadOrders();
  };

  const handleDateChange = (event, date) => {
    setShowDatePicker(false);
    if (date) {
      setSelectedDate(date);
    }
  };

  const formatDate = (date) => {
    return date.toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });
  };

  const formatCurrency = (amount) => {
    return `₹${amount?.toFixed(2) || '0.00'}`;
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'delivered': return COLORS.success;
      case 'cancelled': return COLORS.error;
      case 'pending': return COLORS.warning;
      case 'confirmed': return COLORS.info;
      default: return COLORS.gray;
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'delivered': return 'check-circle';
      case 'cancelled': return 'close-circle';
      case 'pending': return 'clock-outline';
      case 'confirmed': return 'check-circle-outline';
      default: return 'help-circle';
    }
  };

  const renderOrderItem = ({ item }) => (
    <TouchableOpacity
      style={[styles.orderCard, SHADOWS.light]}
      onPress={() => router.push(`/order-tracking/${item.id}`)}
    >
      <View style={styles.orderHeader}>
        <View>
          <Text style={styles.orderNumber}>Order #{item.order_number}</Text>
          <Text style={styles.orderTime}>
            {new Date(item.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
          </Text>
        </View>
        <View style={[styles.statusBadge, { backgroundColor: getStatusColor(item.order_status) + '20' }]}>
          <Icon name={getStatusIcon(item.order_status)} size={14} color={getStatusColor(item.order_status)} />
          <Text style={[styles.statusText, { color: getStatusColor(item.order_status) }]}>
            {item.order_status.toUpperCase()}
          </Text>
        </View>
      </View>

      <View style={styles.orderItems}>
        {item.items?.slice(0, 2).map((orderItem, index) => (
          <Text key={index} style={styles.itemText}>
            {orderItem.quantity}x {orderItem.menu_item_details?.name}
          </Text>
        ))}
        {item.items?.length > 2 && (
          <Text style={styles.moreItems}>+{item.items.length - 2} more items</Text>
        )}
      </View>

      <View style={styles.orderFooter}>
        <Text style={styles.orderTotal}>Total: {formatCurrency(item.grand_total)}</Text>
        <Text style={styles.paymentMethod}>
          {item.payment_method === 'cash' ? '💵 Cash' : 
           item.payment_method === 'card' ? '💳 Card' : 
           item.payment_method === 'qr' ? '📱 QR' : '💰 Payment'}
        </Text>
      </View>
    </TouchableOpacity>
  );

  const SummaryCard = () => (
    <View style={styles.summaryContainer}>
      <View style={[styles.summaryCard, { backgroundColor: COLORS.primary + '10' }]}>
        <Icon name="food" size={24} color={COLORS.primary} />
        <Text style={styles.summaryNumber}>{summary.totalOrders}</Text>
        <Text style={styles.summaryLabel}>Total Orders</Text>
      </View>
      
      <View style={[styles.summaryCard, { backgroundColor: COLORS.success + '10' }]}>
        <Icon name="cash" size={24} color={COLORS.success} />
        <Text style={styles.summaryNumber}>{formatCurrency(summary.totalAmount)}</Text>
        <Text style={styles.summaryLabel}>Total Revenue</Text>
      </View>
      
      <View style={[styles.summaryCard, { backgroundColor: COLORS.success + '10' }]}>
        <Icon name="check-circle" size={24} color={COLORS.success} />
        <Text style={styles.summaryNumber}>{summary.completedOrders}</Text>
        <Text style={styles.summaryLabel}>Completed</Text>
      </View>
      
      <View style={[styles.summaryCard, { backgroundColor: COLORS.error + '10' }]}>
        <Icon name="close-circle" size={24} color={COLORS.error} />
        <Text style={styles.summaryNumber}>{summary.cancelledOrders}</Text>
        <Text style={styles.summaryLabel}>Cancelled</Text>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Icon name="arrow-left" size={24} color={COLORS.text} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Daily Orders</Text>
        <TouchableOpacity onPress={onRefresh}>
          <Icon name="refresh" size={24} color={COLORS.primary} />
        </TouchableOpacity>
      </View>

      {/* Date Selector */}
      <TouchableOpacity
        style={[styles.dateSelector, SHADOWS.light]}
        onPress={() => setShowDatePicker(true)}
      >
        <Icon name="calendar" size={24} color={COLORS.primary} />
        <Text style={styles.dateText}>{formatDate(selectedDate)}</Text>
        <Icon name="chevron-down" size={20} color={COLORS.gray} />
      </TouchableOpacity>

      {/* Summary Cards */}
      <SummaryCard />

      {/* Orders List */}
      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={COLORS.primary} />
          <Text style={styles.loadingText}>Loading orders...</Text>
        </View>
      ) : (
        <FlatList
          data={orders}
          renderItem={renderOrderItem}
          keyExtractor={(item) => item.id?.toString() || Math.random().toString()}
          contentContainerStyle={styles.listContent}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
          }
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <Icon name="package-variant" size={64} color={COLORS.gray} />
              <Text style={styles.emptyTitle}>No Orders Found</Text>
              <Text style={styles.emptyText}>
                No orders were placed on {formatDate(selectedDate)}
              </Text>
            </View>
          }
        />
      )}

      {/* Date Picker Modal */}
      {showDatePicker && (
        <DateTimePicker
          value={selectedDate}
          mode="date"
          display="default"
          onChange={handleDateChange}
          maximumDate={new Date()}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: SIZES.medium,
    paddingVertical: SIZES.base,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.gray + '20',
  },
  headerTitle: {
    fontSize: SIZES.large,
    fontFamily: FONTS.bold,
    color: COLORS.text,
  },
  dateSelector: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: COLORS.white,
    margin: SIZES.medium,
    padding: SIZES.medium,
    borderRadius: SIZES.base * 2,
    ...SHADOWS.light,
  },
  dateText: {
    flex: 1,
    fontSize: SIZES.font,
    color: COLORS.text,
    textAlign: 'center',
    fontFamily: FONTS.medium,
  },
  summaryContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: SIZES.small,
    gap: SIZES.small,
    marginBottom: SIZES.small,
  },
  summaryCard: {
    flex: 1,
    minWidth: '45%',
    backgroundColor: COLORS.white,
    padding: SIZES.medium,
    borderRadius: SIZES.base * 2,
    alignItems: 'center',
    ...SHADOWS.light,
  },
  summaryNumber: {
    fontSize: SIZES.large,
    fontFamily: FONTS.bold,
    color: COLORS.text,
    marginVertical: 4,
  },
  summaryLabel: {
    fontSize: SIZES.small,
    color: COLORS.textLight,
  },
  listContent: {
    padding: SIZES.medium,
    paddingTop: 0,
  },
  orderCard: {
    backgroundColor: COLORS.white,
    borderRadius: SIZES.base * 2,
    padding: SIZES.medium,
    marginBottom: SIZES.medium,
  },
  orderHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SIZES.small,
  },
  orderNumber: {
    fontSize: SIZES.font,
    fontFamily: FONTS.bold,
    color: COLORS.text,
  },
  orderTime: {
    fontSize: SIZES.small,
    color: COLORS.textLight,
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SIZES.small,
    paddingVertical: 4,
    borderRadius: SIZES.base,
    gap: 4,
  },
  statusText: {
    fontSize: 10,
    fontFamily: FONTS.medium,
  },
  orderItems: {
    marginBottom: SIZES.small,
  },
  itemText: {
    fontSize: SIZES.small,
    color: COLORS.text,
    marginVertical: 2,
  },
  moreItems: {
    fontSize: SIZES.small,
    color: COLORS.primary,
    fontFamily: FONTS.medium,
    marginTop: 2,
  },
  orderFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: COLORS.gray + '20',
    paddingTop: SIZES.small,
  },
  orderTotal: {
    fontSize: SIZES.medium,
    fontFamily: FONTS.bold,
    color: COLORS.primary,
  },
  paymentMethod: {
    fontSize: SIZES.small,
    color: COLORS.textLight,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: SIZES.medium,
    fontSize: SIZES.font,
    color: COLORS.textLight,
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: SIZES.xxLarge * 2,
  },
  emptyTitle: {
    fontSize: SIZES.large,
    fontFamily: FONTS.bold,
    color: COLORS.text,
    marginTop: SIZES.medium,
  },
  emptyText: {
    fontSize: SIZES.font,
    color: COLORS.textLight,
    textAlign: 'center',
    marginTop: SIZES.small,
  },
});

