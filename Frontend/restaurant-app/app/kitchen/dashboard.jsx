import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  RefreshControl,
  Alert,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Icon from "react-native-vector-icons/MaterialCommunityIcons";
import { COLORS, SIZES, FONTS, SHADOWS } from "../../constants/theme";
import { useRouter } from "expo-router";
import { kitchenAPI } from "../../api/kitchen";
import { useAuth } from "../../context/AuthContext";

export default function KitchenDashboard() {
  const router = useRouter();
  const { user } = useAuth();
  const [orders, setOrders] = useState([]);
  const [stats, setStats] = useState({ pending: 0, cooking: 0, ready: 0 });
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    loadOrders();
    // દર 30 સેકન્ડે ઓટો રિફ્રેશ
    const interval = setInterval(loadOrders, 30000);
    return () => clearInterval(interval);
  }, []);

  const loadOrders = async () => {
    try {
      const data = await kitchenAPI.getKitchenOrders();
      setOrders(data);

      // સ્ટેટ્સ ગણો
      const pending = data.filter((o) => o.order_status === "pending").length;
      const cooking = data.filter((o) => o.order_status === "cooking").length;
      const ready = data.filter((o) => o.order_status === "ready").length;

      setStats({ pending, cooking, ready });
    } catch (error) {
      console.error("Error loading orders:", error);
    } finally {
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    loadOrders();
  };

  const updateStatus = async (orderId, newStatus) => {
    try {
      await kitchenAPI.updateOrderStatus(orderId, newStatus);
      loadOrders();

      // નોટિફિકેશન
      if (newStatus === "ready") {
        Alert.alert("✅ Ready", "Order is ready to serve");
      }
    } catch (error) {
      Alert.alert("Error", "Failed to update status");
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case "pending":
        return COLORS.warning;
      case "cooking":
        return COLORS.info;
      case "ready":
        return COLORS.success;
      default:
        return COLORS.gray;
    }
  };

  const StatCard = ({ label, value, color, icon }) => (
    <View style={[styles.statCard, { backgroundColor: color + "10" }]}>
      <Icon name={icon} size={24} color={color} />
      <Text style={[styles.statValue, { color }]}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );

  const OrderCard = ({ order }) => {
    const statusColor = getStatusColor(order.order_status);

    return (
      <View style={[styles.orderCard, SHADOWS.medium]}>
        <View style={styles.orderHeader}>
          <View>
            <Text style={styles.tableNumber}>Table {order.table_number}</Text>
            <Text style={styles.orderNumber}>{order.order_number}</Text>
          </View>
          <View
            style={[
              styles.statusBadge,
              { backgroundColor: statusColor + "20" },
            ]}
          >
            <Text style={[styles.statusText, { color: statusColor }]}>
              {order.order_status.toUpperCase()}
            </Text>
          </View>
        </View>

        <View style={styles.itemsList}>
          {order.items?.map((item, index) => (
            <View key={index} style={styles.orderItem}>
              <Text style={styles.itemQuantity}>{item.quantity}x</Text>
              <Text style={styles.itemName}>{item.name}</Text>
              {item.special_requests && (
                <Icon name="information" size={16} color={COLORS.warning} />
              )}
            </View>
          ))}
        </View>

        <View style={styles.orderFooter}>
          <View style={styles.timeInfo}>
            <Icon name="clock-outline" size={16} color={COLORS.primary} />
            <Text style={styles.timeText}>{order.time_elapsed}</Text>
          </View>

          <View style={styles.actionButtons}>
            {order.order_status === "pending" && (
              <>
                <TouchableOpacity
                  style={[
                    styles.actionButton,
                    { backgroundColor: COLORS.info },
                  ]}
                  onPress={() => updateStatus(order.id, "cooking")}
                >
                  <Text style={styles.actionButtonText}>Start</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[
                    styles.actionButton,
                    { backgroundColor: COLORS.error },
                  ]}
                  onPress={() => updateStatus(order.id, "cancelled")}
                >
                  <Text style={styles.actionButtonText}>Cancel</Text>
                </TouchableOpacity>
              </>
            )}

            {order.order_status === "cooking" && (
              <TouchableOpacity
                style={[
                  styles.actionButton,
                  { backgroundColor: COLORS.success },
                ]}
                onPress={() => updateStatus(order.id, "ready")}
              >
                <Text style={styles.actionButtonText}>Mark Ready</Text>
              </TouchableOpacity>
            )}

            {order.order_status === "ready" && (
              <View style={styles.readyBadge}>
                <Icon name="check-circle" size={20} color={COLORS.success} />
                <Text style={styles.readyText}>Ready to Serve</Text>
              </View>
            )}
          </View>
        </View>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.greeting}>
            Hello, Chef {user?.first_name}! 👨‍🍳
          </Text>
          <Text style={styles.subGreeting}>Live Kitchen Orders</Text>
        </View>
        <TouchableOpacity onPress={onRefresh}>
          <Icon name="refresh" size={24} color={COLORS.primary} />
        </TouchableOpacity>
      </View>

      {/* Stats */}
      <View style={styles.statsContainer}>
        <StatCard
          label="Pending"
          value={stats.pending}
          color={COLORS.warning}
          icon="clock-outline"
        />
        <StatCard
          label="Cooking"
          value={stats.cooking}
          color={COLORS.info}
          icon="food"
        />
        <StatCard
          label="Ready"
          value={stats.ready}
          color={COLORS.success}
          icon="check-circle"
        />
      </View>

      {/* Orders */}
      <FlatList
        data={orders}
        renderItem={({ item }) => <OrderCard order={item} />}
        keyExtractor={(item) => item.id.toString()}
        contentContainerStyle={styles.listContent}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Icon name="food-off" size={64} color={COLORS.gray} />
            <Text style={styles.emptyText}>No orders in kitchen</Text>
          </View>
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: SIZES.medium,
    paddingVertical: SIZES.base,
  },
  greeting: {
    fontSize: SIZES.large,
    fontFamily: FONTS.bold,
    color: COLORS.text,
  },
  subGreeting: {
    fontSize: SIZES.small,
    color: COLORS.textLight,
  },
  statsContainer: {
    flexDirection: "row",
    padding: SIZES.medium,
    gap: SIZES.small,
  },
  statCard: {
    flex: 1,
    padding: SIZES.medium,
    borderRadius: SIZES.base * 2,
    alignItems: "center",
  },
  statValue: {
    fontSize: SIZES.xxLarge,
    fontFamily: FONTS.bold,
    marginVertical: 4,
  },
  statLabel: {
    fontSize: SIZES.small,
    color: COLORS.text,
  },
  listContent: {
    padding: SIZES.medium,
  },
  orderCard: {
    backgroundColor: COLORS.white,
    borderRadius: SIZES.base * 2,
    padding: SIZES.medium,
    marginBottom: SIZES.medium,
  },
  orderHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: SIZES.small,
  },
  tableNumber: {
    fontSize: SIZES.medium,
    fontFamily: FONTS.bold,
    color: COLORS.text,
  },
  orderNumber: {
    fontSize: SIZES.small,
    color: COLORS.textLight,
  },
  statusBadge: {
    paddingHorizontal: SIZES.small,
    paddingVertical: 4,
    borderRadius: SIZES.base,
  },
  statusText: {
    fontSize: 10,
    fontFamily: FONTS.bold,
  },
  itemsList: {
    marginBottom: SIZES.medium,
  },
  orderItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 2,
  },
  itemQuantity: {
    width: 30,
    fontSize: SIZES.font,
    color: COLORS.primary,
    fontFamily: FONTS.medium,
  },
  itemName: {
    flex: 1,
    fontSize: SIZES.font,
    color: COLORS.text,
  },
  orderFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderTopWidth: 1,
    borderTopColor: COLORS.gray + "20",
    paddingTop: SIZES.small,
  },
  timeInfo: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  timeText: {
    fontSize: SIZES.small,
    color: COLORS.text,
  },
  actionButtons: {
    flexDirection: "row",
    gap: SIZES.small,
  },
  actionButton: {
    paddingHorizontal: SIZES.medium,
    paddingVertical: SIZES.small,
    borderRadius: SIZES.base,
  },
  actionButtonText: {
    color: COLORS.white,
    fontSize: SIZES.small,
    fontFamily: FONTS.medium,
  },
  readyBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  readyText: {
    color: COLORS.success,
    fontSize: SIZES.small,
    fontFamily: FONTS.medium,
  },
  emptyContainer: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: SIZES.xxLarge * 2,
  },
  emptyText: {
    fontSize: SIZES.medium,
    color: COLORS.textLight,
    marginTop: SIZES.medium,
  },
});
