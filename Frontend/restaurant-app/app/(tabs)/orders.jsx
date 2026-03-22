import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
  RefreshControl,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Icon from "react-native-vector-icons/MaterialCommunityIcons";
import { COLORS, SIZES, FONTS, SHADOWS } from "../../constants/theme";
import { useRouter } from "expo-router";
import { ordersAPI } from "../../api/orders";
import { useAuth } from "../../context/AuthContext";

const OrdersScreen = () => {
  const router = useRouter();
  const { isAuthenticated, user } = useAuth();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [activeTab, setActiveTab] = useState("active");

  useEffect(() => {
    if (!isAuthenticated) {
      router.push("/login");
      return;
    }
    loadOrders();
  }, [isAuthenticated]);

  const loadOrders = async () => {
    setLoading(true);
    try {
      const data = await ordersAPI.getOrders();
      console.log("Orders data received:", data);

      // ખાતરી કરો કે data array છે
      if (Array.isArray(data)) {
        setOrders(data);
      } else {
        console.warn("Orders data is not an array:", data);
        setOrders([]);
      }
    } catch (error) {
      console.error("Error loading orders:", error);
      setOrders([]); // Error આવે તો ખાલી array set કરો
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    loadOrders();
  };

  const getStatusColor = (status) => {
    const colors = {
      pending: COLORS.warning,
      confirmed: COLORS.info,
      preparing: COLORS.secondary,
      ready: COLORS.success,
      delivered: COLORS.success,
      cancelled: COLORS.error,
    };
    return colors[status] || COLORS.gray;
  };

  const getStatusIcon = (status) => {
    const icons = {
      pending: "clock-outline",
      confirmed: "check-circle-outline",
      preparing: "food",
      ready: "package",
      delivered: "check-circle",
      cancelled: "close-circle",
    };
    return icons[status] || "help-circle";
  };

  const formatDate = (dateString) => {
    if (!dateString) return "N/A";
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
      day: "numeric",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const filteredOrders = orders.filter((order) => {
    if (activeTab === "active") {
      return !["delivered", "cancelled"].includes(order.order_status);
    } else {
      return ["delivered", "cancelled"].includes(order.order_status);
    }
  });

  const renderOrderItem = ({ item }) => (
    <TouchableOpacity
      style={[styles.orderCard, SHADOWS.light]}
      onPress={() => router.push(`/order-tracking/${item.id}`)}
    >
      <View style={styles.orderHeader}>
        <View>
          <Text style={styles.orderNumber}>{item.order_number || "N/A"}</Text>
          <Text style={styles.orderDate}>{formatDate(item.created_at)}</Text>
        </View>
        <View
          style={[
            styles.statusBadge,
            { backgroundColor: getStatusColor(item.order_status) + "20" },
          ]}
        >
          <Icon
            name={getStatusIcon(item.order_status)}
            size={14}
            color={getStatusColor(item.order_status)}
          />
          <Text
            style={[
              styles.statusText,
              { color: getStatusColor(item.order_status) },
            ]}
          >
            {item.order_status?.toUpperCase() || "UNKNOWN"}
          </Text>
        </View>
      </View>

      <View style={styles.orderItems}>
        {item.items?.map((orderItem, index) => (
          <Text key={index} style={styles.itemText}>
            {orderItem.quantity}x{" "}
            {orderItem.menu_item_details?.name || orderItem.name || "Item"}
          </Text>
        ))}
        {(!item.items || item.items.length === 0) && (
          <Text style={styles.itemText}>No items</Text>
        )}
      </View>

      <View style={styles.orderFooter}>
        <Text style={styles.orderTotal}>
          Total: ₹{item.grand_total || item.total || 0}
        </Text>
        {item.order_status === "delivered" && (
          <TouchableOpacity style={styles.reorderButton}>
            <Text style={styles.reorderText}>Reorder</Text>
          </TouchableOpacity>
        )}
      </View>
    </TouchableOpacity>
  );

  if (loading && !refreshing) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={COLORS.primary} />
        <Text style={styles.loadingText}>Loading your orders...</Text>
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>My Orders</Text>
        <TouchableOpacity onPress={onRefresh}>
          <Icon name="refresh" size={24} color={COLORS.primary} />
        </TouchableOpacity>
      </View>

      {/* Tabs */}
      <View style={styles.tabContainer}>
        <TouchableOpacity
          style={[styles.tab, activeTab === "active" && styles.activeTab]}
          onPress={() => setActiveTab("active")}
        >
          <Text
            style={[
              styles.tabText,
              activeTab === "active" && styles.activeTabText,
            ]}
          >
            Active
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, activeTab === "history" && styles.activeTab]}
          onPress={() => setActiveTab("history")}
        >
          <Text
            style={[
              styles.tabText,
              activeTab === "history" && styles.activeTabText,
            ]}
          >
            History
          </Text>
        </TouchableOpacity>
      </View>

      {/* Orders List */}
      <FlatList
        data={filteredOrders}
        renderItem={renderOrderItem}
        keyExtractor={(item) => item.id?.toString() || Math.random().toString()}
        contentContainerStyle={styles.ordersList}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Icon name="package-variant" size={64} color={COLORS.gray} />
            <Text style={styles.emptyTitle}>No orders found</Text>
            <Text style={styles.emptyText}>
              {activeTab === "active"
                ? "You don't have any active orders"
                : "You haven't placed any orders yet"}
            </Text>
            {activeTab === "history" && (
              <TouchableOpacity
                style={styles.browseButton}
                onPress={() => router.push("/menu")}
              >
                <Text style={styles.browseButtonText}>Browse Menu</Text>
              </TouchableOpacity>
            )}
          </View>
        }
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  loadingText: {
    marginTop: SIZES.medium,
    fontSize: SIZES.font,
    color: COLORS.textLight,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: SIZES.medium,
    paddingVertical: SIZES.base,
  },
  headerTitle: {
    fontSize: SIZES.large,
    fontFamily: FONTS.bold,
    color: COLORS.text,
  },
  tabContainer: {
    flexDirection: "row",
    paddingHorizontal: SIZES.medium,
    paddingVertical: SIZES.small,
    gap: SIZES.small,
  },
  tab: {
    flex: 1,
    paddingVertical: SIZES.small,
    alignItems: "center",
    borderRadius: SIZES.base * 2,
    backgroundColor: COLORS.surface,
  },
  activeTab: {
    backgroundColor: COLORS.primary,
  },
  tabText: {
    fontSize: SIZES.font,
    color: COLORS.text,
    fontFamily: FONTS.medium,
  },
  activeTabText: {
    color: COLORS.white,
  },
  ordersList: {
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
  orderNumber: {
    fontSize: SIZES.font,
    fontFamily: FONTS.bold,
    color: COLORS.text,
  },
  orderDate: {
    fontSize: SIZES.small,
    color: COLORS.textLight,
    marginTop: 2,
  },
  statusBadge: {
    flexDirection: "row",
    alignItems: "center",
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
  orderFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderTopWidth: 1,
    borderTopColor: COLORS.gray + "20",
    paddingTop: SIZES.small,
  },
  orderTotal: {
    fontSize: SIZES.medium,
    fontFamily: FONTS.bold,
    color: COLORS.primary,
  },
  reorderButton: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: SIZES.medium,
    paddingVertical: SIZES.small,
    borderRadius: SIZES.base,
  },
  reorderText: {
    color: COLORS.white,
    fontSize: SIZES.small,
    fontFamily: FONTS.medium,
  },
  emptyContainer: {
    alignItems: "center",
    justifyContent: "center",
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
    textAlign: "center",
    marginTop: SIZES.small,
  },
  browseButton: {
    marginTop: SIZES.large,
    backgroundColor: COLORS.primary,
    paddingHorizontal: SIZES.large,
    paddingVertical: SIZES.medium,
    borderRadius: SIZES.base * 2,
  },
  browseButtonText: {
    color: COLORS.white,
    fontSize: SIZES.font,
    fontFamily: FONTS.medium,
  },
});

export default OrdersScreen;
