import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  RefreshControl,
  Alert,
  Modal,
  ScrollView,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Icon from "react-native-vector-icons/MaterialCommunityIcons";
import { COLORS, SIZES, FONTS, SHADOWS } from "../../constants/theme";
import { useRouter } from "expo-router";
import { kitchenAPI } from "../../api/kitchen";
import { useAuth } from "../../context/AuthContext";

export default function KitchenDashboard() {
  const router = useRouter();
  const { user, logout } = useAuth(); // ✅ logout ઉમેર્યું
  const [orders, setOrders] = useState([]);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [modalVisible, setModalVisible] = useState(false);
  const [stats, setStats] = useState({
    pending: 0,
    cooking: 0,
    ready: 0,
    totalToday: 0,
  });
  const [refreshing, setRefreshing] = useState(false);
  const [activeTab, setActiveTab] = useState("pending");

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

      const pending = data.filter((o) => o.order_status === "pending").length;
      const cooking = data.filter((o) => o.order_status === "cooking").length;
      const ready = data.filter((o) => o.order_status === "ready").length;
      const totalToday = data.length;

      setStats({ pending, cooking, ready, totalToday });

      const newOrders = data.filter((o) => o.order_status === "pending");
      if (newOrders.length > 0 && pending > 0) {
        console.log(`${newOrders.length} new order(s) received!`);
      }
    } catch (error) {
      console.error("Error loading kitchen orders:", error);
    } finally {
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    loadOrders();
  };

  // ✅ Logout ફંક્શન
  const handleLogout = () => {
    Alert.alert("Logout", "Are you sure you want to logout?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Logout",
        style: "destructive",
        onPress: async () => {
          await logout();
          router.replace("/login");
        },
      },
    ]);
  };

  const updateOrderStatus = async (orderId, newStatus) => {
    try {
      const result = await kitchenAPI.updateOrderStatus(orderId, newStatus);
      if (result.success) {
        setOrders((prev) =>
          prev.map((order) =>
            order.id === orderId
              ? { ...order, order_status: newStatus }
              : order,
          ),
        );

        const updatedOrders = orders.map((order) =>
          order.id === orderId ? { ...order, order_status: newStatus } : order,
        );

        const pending = updatedOrders.filter(
          (o) => o.order_status === "pending",
        ).length;
        const cooking = updatedOrders.filter(
          (o) => o.order_status === "cooking",
        ).length;
        const ready = updatedOrders.filter(
          (o) => o.order_status === "ready",
        ).length;
        setStats({ pending, cooking, ready, totalToday: stats.totalToday });

        if (newStatus === "cooking") {
          Alert.alert("✅ Started", "Order is now cooking");
        } else if (newStatus === "ready") {
          Alert.alert("✅ Ready", "Order is ready to serve");
        }
      }
    } catch (error) {
      Alert.alert("Error", "Failed to update order status");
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
      case "served":
        return COLORS.secondary;
      case "cancelled":
        return COLORS.error;
      default:
        return COLORS.gray;
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case "pending":
        return "clock-outline";
      case "cooking":
        return "food";
      case "ready":
        return "check-circle";
      case "served":
        return "silverware";
      case "cancelled":
        return "close-circle";
      default:
        return "help-circle";
    }
  };

  const getTimeElapsed = (createdAt) => {
    const created = new Date(createdAt);
    const now = new Date();
    const diffMs = now - created;
    const diffMins = Math.floor(diffMs / 60000);

    if (diffMins < 60) {
      return `${diffMins} min`;
    } else {
      const hours = Math.floor(diffMins / 60);
      const mins = diffMins % 60;
      return `${hours}h ${mins}m`;
    }
  };

  const viewOrderDetails = (order) => {
    setSelectedOrder(order);
    setModalVisible(true);
  };

  const getFilteredOrders = () => {
    if (activeTab === "pending") {
      return orders.filter((o) => o.order_status === "pending");
    } else if (activeTab === "cooking") {
      return orders.filter((o) => o.order_status === "cooking");
    } else if (activeTab === "ready") {
      return orders.filter((o) => o.order_status === "ready");
    } else if (activeTab === "completed") {
      return orders.filter((o) => o.order_status === "served");
    }
    return orders;
  };

  const StatCard = ({ label, value, color, icon, onPress }) => (
    <TouchableOpacity
      style={[
        styles.statCard,
        { backgroundColor: color + "10" },
        activeTab === label.toLowerCase() && styles.statCardActive,
      ]}
      onPress={() => setActiveTab(label.toLowerCase())}
    >
      <Icon name={icon} size={24} color={color} />
      <Text style={[styles.statValue, { color }]}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </TouchableOpacity>
  );

  const OrderCard = ({ order }) => {
    const statusColor = getStatusColor(order.order_status);
    const timeElapsed = getTimeElapsed(order.created_at);

    return (
      <TouchableOpacity
        style={[styles.orderCard, SHADOWS.medium]}
        onPress={() => viewOrderDetails(order)}
      >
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
            <Icon
              name={getStatusIcon(order.order_status)}
              size={14}
              color={statusColor}
            />
            <Text style={[styles.statusText, { color: statusColor }]}>
              {order.order_status.toUpperCase()}
            </Text>
          </View>
        </View>

        <View style={styles.itemsPreview}>
          {order.items?.slice(0, 3).map((item, index) => (
            <View key={index} style={styles.previewItem}>
              <Text style={styles.previewQuantity}>{item.quantity}x</Text>
              <Text style={styles.previewName}>{item.name}</Text>
            </View>
          ))}
          {order.items?.length > 3 && (
            <Text style={styles.moreItems}>
              +{order.items.length - 3} more items
            </Text>
          )}
        </View>

        <View style={styles.orderFooter}>
          <View style={styles.timeContainer}>
            <Icon name="clock-outline" size={14} color={COLORS.primary} />
            <Text style={styles.timeText}>{timeElapsed}</Text>
          </View>

          <View style={styles.actionButtons}>
            {order.order_status === "pending" && (
              <>
                <TouchableOpacity
                  style={[
                    styles.actionButton,
                    { backgroundColor: COLORS.info },
                  ]}
                  onPress={() => updateOrderStatus(order.id, "cooking")}
                >
                  <Text style={styles.actionButtonText}>Start</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[
                    styles.actionButton,
                    { backgroundColor: COLORS.error },
                  ]}
                  onPress={() => updateOrderStatus(order.id, "cancelled")}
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
                onPress={() => updateOrderStatus(order.id, "ready")}
              >
                <Text style={styles.actionButtonText}>Mark Ready</Text>
              </TouchableOpacity>
            )}

            {order.order_status === "ready" && (
              <View style={styles.readyBadge}>
                <Icon name="check-circle" size={18} color={COLORS.success} />
                <Text style={styles.readyText}>Ready to Serve</Text>
              </View>
            )}
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  const OrderDetailsModal = () => (
    <Modal
      visible={modalVisible}
      animationType="slide"
      transparent={true}
      onRequestClose={() => setModalVisible(false)}
    >
      <View style={styles.modalContainer}>
        <View style={styles.modalContent}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Order Details</Text>
            <TouchableOpacity onPress={() => setModalVisible(false)}>
              <Icon name="close" size={24} color={COLORS.text} />
            </TouchableOpacity>
          </View>

          {selectedOrder && (
            <ScrollView showsVerticalScrollIndicator={false}>
              <View style={styles.detailCard}>
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Table Number:</Text>
                  <Text style={styles.detailValue}>
                    Table {selectedOrder.table_number}
                  </Text>
                </View>
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Order Number:</Text>
                  <Text style={styles.detailValue}>
                    {selectedOrder.order_number}
                  </Text>
                </View>
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Order Time:</Text>
                  <Text style={styles.detailValue}>
                    {new Date(selectedOrder.created_at).toLocaleTimeString()}
                  </Text>
                </View>
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Status:</Text>
                  <View
                    style={[
                      styles.statusBadge,
                      {
                        backgroundColor:
                          getStatusColor(selectedOrder.order_status) + "20",
                      },
                    ]}
                  >
                    <Text
                      style={[
                        styles.statusText,
                        { color: getStatusColor(selectedOrder.order_status) },
                      ]}
                    >
                      {selectedOrder.order_status.toUpperCase()}
                    </Text>
                  </View>
                </View>
              </View>

              <Text style={styles.sectionTitle}>Items Ordered</Text>
              {selectedOrder.items?.map((item, index) => (
                <View
                  key={index}
                  style={[styles.itemDetailCard, SHADOWS.light]}
                >
                  <View style={styles.itemHeader}>
                    <Text style={styles.itemQuantity}>{item.quantity}x</Text>
                    <Text style={styles.itemName}>{item.name}</Text>
                  </View>
                  {item.special_requests && (
                    <View style={styles.specialRequest}>
                      <Icon
                        name="information"
                        size={14}
                        color={COLORS.warning}
                      />
                      <Text style={styles.specialRequestText}>
                        {item.special_requests}
                      </Text>
                    </View>
                  )}
                  {item.status && (
                    <View style={styles.itemStatus}>
                      <Text style={styles.itemStatusLabel}>Status:</Text>
                      <Text
                        style={[
                          styles.itemStatusValue,
                          { color: getStatusColor(item.status) },
                        ]}
                      >
                        {item.status}
                      </Text>
                    </View>
                  )}
                </View>
              ))}

              {selectedOrder.special_instructions && (
                <View style={styles.specialCard}>
                  <Text style={styles.sectionTitle}>Special Instructions</Text>
                  <Text style={styles.specialText}>
                    {selectedOrder.special_instructions}
                  </Text>
                </View>
              )}

              <View style={styles.modalActions}>
                {selectedOrder.order_status === "pending" && (
                  <>
                    <TouchableOpacity
                      style={[
                        styles.modalActionButton,
                        { backgroundColor: COLORS.info },
                      ]}
                      onPress={() => {
                        updateOrderStatus(selectedOrder.id, "cooking");
                        setModalVisible(false);
                      }}
                    >
                      <Icon name="food" size={20} color={COLORS.white} />
                      <Text style={styles.modalActionText}>Start Cooking</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={[
                        styles.modalActionButton,
                        { backgroundColor: COLORS.error },
                      ]}
                      onPress={() => {
                        updateOrderStatus(selectedOrder.id, "cancelled");
                        setModalVisible(false);
                      }}
                    >
                      <Icon name="close" size={20} color={COLORS.white} />
                      <Text style={styles.modalActionText}>Cancel Order</Text>
                    </TouchableOpacity>
                  </>
                )}

                {selectedOrder.order_status === "cooking" && (
                  <TouchableOpacity
                    style={[
                      styles.modalActionButton,
                      { backgroundColor: COLORS.success },
                    ]}
                    onPress={() => {
                      updateOrderStatus(selectedOrder.id, "ready");
                      setModalVisible(false);
                    }}
                  >
                    <Icon name="check-circle" size={20} color={COLORS.white} />
                    <Text style={styles.modalActionText}>Mark as Ready</Text>
                  </TouchableOpacity>
                )}

                {selectedOrder.order_status === "ready" && (
                  <TouchableOpacity
                    style={[
                      styles.modalActionButton,
                      { backgroundColor: COLORS.secondary },
                    ]}
                    onPress={() => {
                      updateOrderStatus(selectedOrder.id, "served");
                      setModalVisible(false);
                    }}
                  >
                    <Icon name="silverware" size={20} color={COLORS.white} />
                    <Text style={styles.modalActionText}>Mark as Served</Text>
                  </TouchableOpacity>
                )}
              </View>
            </ScrollView>
          )}
        </View>
      </View>
    </Modal>
  );

  return (
    <SafeAreaView style={styles.container}>
      {/* Header with Logout Button */}
      <View style={styles.header}>
        <View>
          <Text style={styles.greeting}>
            Hello, Chef {user?.first_name || "Kitchen"}! 👨‍🍳
          </Text>
          <Text style={styles.subGreeting}>Live Kitchen Orders</Text>
        </View>
        <View style={styles.headerActions}>
          <TouchableOpacity onPress={onRefresh} style={styles.headerButton}>
            <Icon name="refresh" size={24} color={COLORS.primary} />
          </TouchableOpacity>
          <TouchableOpacity onPress={handleLogout} style={styles.headerButton}>
            <Icon name="logout" size={24} color={COLORS.error} />
          </TouchableOpacity>
        </View>
      </View>

      {/* Stats Cards */}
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

      {/* Orders List */}
      <FlatList
        data={getFilteredOrders()}
        renderItem={({ item }) => <OrderCard order={item} />}
        keyExtractor={(item) => item.id.toString()}
        contentContainerStyle={styles.listContent}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Icon name="food-off" size={64} color={COLORS.gray} />
            <Text style={styles.emptyTitle}>No orders in kitchen</Text>
            <Text style={styles.emptyText}>
              {activeTab === "pending" && "All orders are being processed"}
              {activeTab === "cooking" && "No orders are currently cooking"}
              {activeTab === "ready" && "No orders are ready to serve"}
            </Text>
          </View>
        }
      />

      {/* Order Details Modal */}
      <OrderDetailsModal />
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
  headerActions: {
    flexDirection: "row",
    gap: SIZES.small,
  },
  headerButton: {
    padding: 8,
    borderRadius: SIZES.base,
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
    paddingHorizontal: SIZES.medium,
    gap: SIZES.small,
    marginBottom: SIZES.medium,
  },
  statCard: {
    flex: 1,
    padding: SIZES.medium,
    borderRadius: SIZES.base * 2,
    alignItems: "center",
  },
  statCardActive: {
    borderWidth: 2,
    borderColor: COLORS.primary,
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
  itemsPreview: {
    marginBottom: SIZES.small,
  },
  previewItem: {
    flexDirection: "row",
    alignItems: "center",
    marginVertical: 2,
  },
  previewQuantity: {
    width: 30,
    fontSize: SIZES.small,
    color: COLORS.primary,
    fontFamily: FONTS.medium,
  },
  previewName: {
    flex: 1,
    fontSize: SIZES.small,
    color: COLORS.text,
  },
  moreItems: {
    fontSize: SIZES.small,
    color: COLORS.textLight,
    marginTop: 2,
  },
  orderFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderTopWidth: 1,
    borderTopColor: COLORS.gray + "20",
    paddingTop: SIZES.small,
  },
  timeContainer: {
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
  emptyTitle: {
    fontSize: SIZES.large,
    fontFamily: FONTS.bold,
    color: COLORS.text,
    marginTop: SIZES.medium,
  },
  emptyText: {
    fontSize: SIZES.font,
    color: COLORS.textLight,
    marginTop: SIZES.small,
  },
  modalContainer: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "flex-end",
  },
  modalContent: {
    backgroundColor: COLORS.white,
    borderTopLeftRadius: SIZES.base * 3,
    borderTopRightRadius: SIZES.base * 3,
    padding: SIZES.medium,
    maxHeight: "90%",
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: SIZES.medium,
  },
  modalTitle: {
    fontSize: SIZES.large,
    fontFamily: FONTS.bold,
    color: COLORS.text,
  },
  detailCard: {
    backgroundColor: COLORS.surface,
    borderRadius: SIZES.base * 2,
    padding: SIZES.medium,
    marginBottom: SIZES.medium,
  },
  detailRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: SIZES.small,
  },
  detailLabel: {
    fontSize: SIZES.font,
    color: COLORS.textLight,
  },
  detailValue: {
    fontSize: SIZES.font,
    color: COLORS.text,
    fontFamily: FONTS.medium,
  },
  sectionTitle: {
    fontSize: SIZES.medium,
    fontFamily: FONTS.bold,
    color: COLORS.text,
    marginBottom: SIZES.small,
  },
  itemDetailCard: {
    backgroundColor: COLORS.white,
    borderRadius: SIZES.base * 2,
    padding: SIZES.medium,
    marginBottom: SIZES.small,
  },
  itemHeader: {
    flexDirection: "row",
    alignItems: "center",
  },
  itemQuantity: {
    fontSize: SIZES.font,
    fontFamily: FONTS.bold,
    color: COLORS.primary,
    marginRight: SIZES.small,
  },
  itemName: {
    flex: 1,
    fontSize: SIZES.font,
    color: COLORS.text,
  },
  specialRequest: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: SIZES.small,
    gap: 4,
  },
  specialRequestText: {
    fontSize: SIZES.small,
    color: COLORS.warning,
  },
  itemStatus: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: SIZES.small,
    gap: 4,
  },
  itemStatusLabel: {
    fontSize: SIZES.small,
    color: COLORS.textLight,
  },
  itemStatusValue: {
    fontSize: SIZES.small,
    fontFamily: FONTS.medium,
  },
  specialCard: {
    backgroundColor: COLORS.surface,
    borderRadius: SIZES.base * 2,
    padding: SIZES.medium,
    marginVertical: SIZES.medium,
  },
  specialText: {
    fontSize: SIZES.font,
    color: COLORS.text,
    marginTop: SIZES.small,
  },
  modalActions: {
    flexDirection: "row",
    gap: SIZES.small,
    marginTop: SIZES.medium,
    marginBottom: SIZES.large,
  },
  modalActionButton: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    padding: SIZES.medium,
    borderRadius: SIZES.base * 2,
    gap: SIZES.small,
  },
  modalActionText: {
    color: COLORS.white,
    fontSize: SIZES.font,
    fontFamily: FONTS.medium,
  },
});
