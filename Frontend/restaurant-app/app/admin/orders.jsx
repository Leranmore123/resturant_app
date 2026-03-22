import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Modal,
  ScrollView,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Icon from "react-native-vector-icons/MaterialCommunityIcons";
import { COLORS, SIZES, FONTS, SHADOWS } from "../../constants/theme";
import { useRouter } from "expo-router";
import { adminAPI } from "../../api/admin";

export default function OrdersScreen() {
  const router = useRouter();
  const [orders, setOrders] = useState({
    delivery_orders: [],
    dine_in_orders: [],
  });
  const [loading, setLoading] = useState(true);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [modalVisible, setModalVisible] = useState(false);
  const [activeTab, setActiveTab] = useState("all");

  useEffect(() => {
    loadOrders();
  }, []);

  const loadOrders = async () => {
    setLoading(true);
    try {
      const data = await adminAPI.getAllOrders();
      setOrders(data);
    } catch (error) {
      console.error("Error loading orders:", error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case "pending":
        return COLORS.warning;
      case "confirmed":
      case "cooking":
        return COLORS.info;
      case "preparing":
        return COLORS.secondary;
      case "ready":
      case "delivered":
      case "served":
        return COLORS.success;
      case "cancelled":
        return COLORS.error;
      default:
        return COLORS.gray;
    }
  };

  const viewOrderDetails = async (orderId, type) => {
    try {
      const details = await adminAPI.getOrderDetail(orderId, type);
      setSelectedOrder(details);
      setModalVisible(true);
    } catch (error) {
      console.error("Error loading order details:", error);
    }
  };

  const getAllOrders = () => {
    const all = [
      ...orders.delivery_orders.map((o) => ({ ...o, orderType: "delivery" })),
      ...orders.dine_in_orders.map((o) => ({ ...o, orderType: "dine-in" })),
    ];
    return all.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
  };

  const getFilteredOrders = () => {
    const all = getAllOrders();
    if (activeTab === "all") return all;
    return all.filter((o) => o.status === activeTab);
  };

  const renderOrderItem = ({ item }) => (
    <TouchableOpacity
      style={[styles.orderCard, SHADOWS.light]}
      onPress={() => viewOrderDetails(item.id, item.orderType)}
    >
      <View style={styles.orderHeader}>
        <View>
          <Text style={styles.orderNumber}>{item.order_number}</Text>
          <Text style={styles.orderType}>
            {item.type === "delivery" ? "🚚 Delivery" : "🍽️ Dine-in"}
          </Text>
        </View>
        <View
          style={[
            styles.statusBadge,
            { backgroundColor: getStatusColor(item.status) + "20" },
          ]}
        >
          <Text
            style={[styles.statusText, { color: getStatusColor(item.status) }]}
          >
            {item.status.toUpperCase()}
          </Text>
        </View>
      </View>

      <View style={styles.orderDetails}>
        <Text style={styles.customerInfo}>
          {item.type === "delivery"
            ? `Customer: ${item.customer}`
            : `Table ${item.table} | Waiter: ${item.waiter || "N/A"}`}
        </Text>
        <Text style={styles.orderTime}>
          {new Date(item.created_at).toLocaleString()}
        </Text>
      </View>

      <View style={styles.orderFooter}>
        <Text style={styles.orderTotal}>Total: ₹{item.total}</Text>
        <Text style={styles.paymentStatus}>Payment: {item.payment_status}</Text>
      </View>
    </TouchableOpacity>
  );

  const OrderDetailsModal = () => (
    <Modal visible={modalVisible} animationType="slide" transparent={true}>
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
              <View style={styles.detailSection}>
                <Text style={styles.detailLabel}>Order Number:</Text>
                <Text style={styles.detailValue}>
                  {selectedOrder.order_number}
                </Text>
              </View>

              <View style={styles.detailSection}>
                <Text style={styles.detailLabel}>Type:</Text>
                <Text style={styles.detailValue}>
                  {selectedOrder.type === "delivery" ? "Delivery" : "Dine-in"}
                </Text>
              </View>

              {selectedOrder.type === "delivery" ? (
                <>
                  <View style={styles.detailSection}>
                    <Text style={styles.detailLabel}>Customer:</Text>
                    <Text style={styles.detailValue}>
                      {selectedOrder.customer?.name}
                    </Text>
                  </View>
                  <View style={styles.detailSection}>
                    <Text style={styles.detailLabel}>Email:</Text>
                    <Text style={styles.detailValue}>
                      {selectedOrder.customer?.email}
                    </Text>
                  </View>
                  <View style={styles.detailSection}>
                    <Text style={styles.detailLabel}>Phone:</Text>
                    <Text style={styles.detailValue}>
                      {selectedOrder.customer?.phone}
                    </Text>
                  </View>
                  <View style={styles.detailSection}>
                    <Text style={styles.detailLabel}>Address:</Text>
                    <Text style={styles.detailValue}>
                      {selectedOrder.customer?.address}
                    </Text>
                  </View>
                </>
              ) : (
                <>
                  <View style={styles.detailSection}>
                    <Text style={styles.detailLabel}>Table:</Text>
                    <Text style={styles.detailValue}>
                      Table {selectedOrder.table}
                    </Text>
                  </View>
                  <View style={styles.detailSection}>
                    <Text style={styles.detailLabel}>Waiter:</Text>
                    <Text style={styles.detailValue}>
                      {selectedOrder.waiter || "N/A"}
                    </Text>
                  </View>
                  <View style={styles.detailSection}>
                    <Text style={styles.detailLabel}>Customer Count:</Text>
                    <Text style={styles.detailValue}>
                      {selectedOrder.customer_count}
                    </Text>
                  </View>
                </>
              )}

              <Text style={styles.itemsTitle}>Items Ordered:</Text>
              {selectedOrder.items?.map((item, index) => (
                <View key={index} style={styles.itemRow}>
                  <Text style={styles.itemQuantity}>{item.quantity}x</Text>
                  <Text style={styles.itemName}>{item.name}</Text>
                  <Text style={styles.itemPrice}>₹{item.total}</Text>
                </View>
              ))}

              <View style={styles.totalSection}>
                <View style={styles.totalRow}>
                  <Text style={styles.totalLabel}>Subtotal:</Text>
                  <Text style={styles.totalValue}>
                    ₹{selectedOrder.subtotal}
                  </Text>
                </View>
                <View style={styles.totalRow}>
                  <Text style={styles.totalLabel}>Tax:</Text>
                  <Text style={styles.totalValue}>₹{selectedOrder.tax}</Text>
                </View>
                {selectedOrder.delivery_charge && (
                  <View style={styles.totalRow}>
                    <Text style={styles.totalLabel}>Delivery:</Text>
                    <Text style={styles.totalValue}>
                      ₹{selectedOrder.delivery_charge}
                    </Text>
                  </View>
                )}
                <View style={[styles.totalRow, styles.grandTotal]}>
                  <Text style={styles.grandTotalLabel}>Total:</Text>
                  <Text style={styles.grandTotalValue}>
                    ₹{selectedOrder.total}
                  </Text>
                </View>
              </View>

              <View style={styles.statusSection}>
                <View style={styles.statusRow}>
                  <Text style={styles.statusLabel}>Order Status:</Text>
                  <View
                    style={[
                      styles.statusBadge,
                      {
                        backgroundColor:
                          getStatusColor(selectedOrder.status) + "20",
                      },
                    ]}
                  >
                    <Text
                      style={[
                        styles.statusText,
                        { color: getStatusColor(selectedOrder.status) },
                      ]}
                    >
                      {selectedOrder.status.toUpperCase()}
                    </Text>
                  </View>
                </View>
                <View style={styles.statusRow}>
                  <Text style={styles.statusLabel}>Payment Status:</Text>
                  <View
                    style={[
                      styles.statusBadge,
                      {
                        backgroundColor:
                          selectedOrder.payment_status === "completed"
                            ? COLORS.success + "20"
                            : COLORS.warning + "20",
                      },
                    ]}
                  >
                    <Text
                      style={[
                        styles.statusText,
                        {
                          color:
                            selectedOrder.payment_status === "completed"
                              ? COLORS.success
                              : COLORS.warning,
                        },
                      ]}
                    >
                      {selectedOrder.payment_status.toUpperCase()}
                    </Text>
                  </View>
                </View>
              </View>
            </ScrollView>
          )}
        </View>
      </View>
    </Modal>
  );

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Icon name="arrow-left" size={24} color={COLORS.text} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>All Orders</Text>
        <TouchableOpacity onPress={loadOrders}>
          <Icon name="refresh" size={24} color={COLORS.primary} />
        </TouchableOpacity>
      </View>

      {/* Tabs */}
      <View style={styles.tabContainer}>
        {["all", "pending", "completed", "cancelled"].map((tab) => (
          <TouchableOpacity
            key={tab}
            style={[styles.tab, activeTab === tab && styles.activeTab]}
            onPress={() => setActiveTab(tab)}
          >
            <Text
              style={[
                styles.tabText,
                activeTab === tab && styles.activeTabText,
              ]}
            >
              {tab.charAt(0).toUpperCase() + tab.slice(1)}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Orders List */}
      <FlatList
        data={getFilteredOrders()}
        renderItem={renderOrderItem}
        keyExtractor={(item) => `${item.orderType}-${item.id}`}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        refreshing={loading}
        onRefresh={loadOrders}
      />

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
    borderBottomWidth: 1,
    borderBottomColor: COLORS.gray + "20",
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
    fontSize: SIZES.small,
    color: COLORS.text,
    fontFamily: FONTS.medium,
  },
  activeTabText: {
    color: COLORS.white,
  },
  listContent: {
    padding: SIZES.medium,
  },
  orderCard: {
    backgroundColor: COLORS.white,
    padding: SIZES.medium,
    borderRadius: SIZES.base * 2,
    marginBottom: SIZES.medium,
  },
  orderHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: SIZES.small,
  },
  orderNumber: {
    fontSize: SIZES.medium,
    fontFamily: FONTS.bold,
    color: COLORS.text,
  },
  orderType: {
    fontSize: SIZES.small,
    color: COLORS.textLight,
    marginTop: 2,
  },
  statusBadge: {
    paddingHorizontal: SIZES.small,
    paddingVertical: 4,
    borderRadius: SIZES.base,
  },
  statusText: {
    fontSize: 10,
    fontFamily: FONTS.medium,
  },
  orderDetails: {
    marginBottom: SIZES.small,
  },
  customerInfo: {
    fontSize: SIZES.font,
    color: COLORS.text,
  },
  orderTime: {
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
  orderTotal: {
    fontSize: SIZES.medium,
    fontFamily: FONTS.bold,
    color: COLORS.primary,
  },
  paymentStatus: {
    fontSize: SIZES.small,
    color: COLORS.text,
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
  detailSection: {
    marginBottom: SIZES.small,
  },
  detailLabel: {
    fontSize: SIZES.small,
    color: COLORS.textLight,
  },
  detailValue: {
    fontSize: SIZES.font,
    color: COLORS.text,
    fontFamily: FONTS.medium,
  },
  itemsTitle: {
    fontSize: SIZES.medium,
    fontFamily: FONTS.bold,
    color: COLORS.text,
    marginTop: SIZES.medium,
    marginBottom: SIZES.small,
  },
  itemRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 4,
  },
  itemQuantity: {
    width: 50,
    fontSize: SIZES.font,
    color: COLORS.primary,
    fontFamily: FONTS.medium,
  },
  itemName: {
    flex: 1,
    fontSize: SIZES.font,
    color: COLORS.text,
  },
  itemPrice: {
    fontSize: SIZES.font,
    color: COLORS.text,
    fontFamily: FONTS.medium,
  },
  totalSection: {
    marginTop: SIZES.medium,
    paddingTop: SIZES.medium,
    borderTopWidth: 1,
    borderTopColor: COLORS.gray + "20",
  },
  totalRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 2,
  },
  totalLabel: {
    fontSize: SIZES.font,
    color: COLORS.textLight,
  },
  totalValue: {
    fontSize: SIZES.font,
    color: COLORS.text,
  },
  grandTotal: {
    marginTop: SIZES.small,
    paddingTop: SIZES.small,
    borderTopWidth: 1,
    borderTopColor: COLORS.gray + "20",
  },
  grandTotalLabel: {
    fontSize: SIZES.medium,
    fontFamily: FONTS.bold,
    color: COLORS.text,
  },
  grandTotalValue: {
    fontSize: SIZES.medium,
    fontFamily: FONTS.bold,
    color: COLORS.primary,
  },
  statusSection: {
    marginTop: SIZES.medium,
  },
  statusRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: SIZES.small,
  },
  statusLabel: {
    fontSize: SIZES.font,
    color: COLORS.text,
  },
});
