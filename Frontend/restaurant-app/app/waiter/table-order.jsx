import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  Modal,
  ActivityIndicator,
  RefreshControl,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Icon from "react-native-vector-icons/MaterialCommunityIcons";
import { COLORS, SIZES, FONTS, SHADOWS } from "../../constants/theme";
import { useRouter, useLocalSearchParams } from "expo-router";
import { tablesAPI } from "../../api/tables";
import Button from "../../components/Button";

export default function TableOrderScreen() {
  const router = useRouter();
  const { tableId, tableNumber } = useLocalSearchParams();

  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [showBillModal, setShowBillModal] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState("qr");
  const [processingPayment, setProcessingPayment] = useState(false);

  useEffect(() => {
    loadOrder();
  }, []);

  const loadOrder = async () => {
    setLoading(true);
    try {
      const activeOrder = await tablesAPI.getActiveOrder(tableId);

      if (activeOrder && activeOrder.id) {
        const orderData = {
          id: activeOrder.id,
          order_number: activeOrder.order_number || "N/A",
          order_status: activeOrder.order_status || "pending",
          payment_status: activeOrder.payment_status || "pending",
          payment_method: activeOrder.payment_method || "",
          customer_name: activeOrder.customer_name || "Guest",
          customer_count: activeOrder.customer_count || 1,
          special_instructions: activeOrder.special_instructions || "",
          created_at: activeOrder.created_at || new Date().toISOString(),
          updated_at: activeOrder.updated_at || new Date().toISOString(),
          subtotal: parseFloat(activeOrder.subtotal) || 0,
          tax_amount: parseFloat(activeOrder.tax_amount) || 0,
          grand_total: parseFloat(activeOrder.grand_total) || 0,
          items: activeOrder.items || [],
        };
        setOrder(orderData);
      } else {
        setOrder(null);
      }
    } catch (error) {
      console.error("Error loading order:", error);
      setOrder(null);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    loadOrder();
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

  const getStatusText = (status) => {
    switch (status) {
      case "pending":
        return "Pending";
      case "cooking":
        return "Cooking";
      case "ready":
        return "Ready to Serve";
      case "served":
        return "Served";
      case "cancelled":
        return "Cancelled";
      default:
        return status || "Unknown";
    }
  };

  const formatTime = (dateString) => {
    if (!dateString) return "N/A";
    try {
      const date = new Date(dateString);
      return date.toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      });
    } catch (e) {
      return "N/A";
    }
  };

  const formatCurrency = (amount) => {
    if (amount === undefined || amount === null) return "₹0";
    const num = parseFloat(amount);
    return isNaN(num) ? "₹0" : `₹${num.toFixed(2)}`;
  };

  const handlePayment = async () => {
    setProcessingPayment(true);
    setTimeout(() => {
      setProcessingPayment(false);
      setShowPaymentModal(false);
      Alert.alert(
        "Payment Successful",
        `${formatCurrency(order?.grand_total)} has been paid successfully!`,
        [
          {
            text: "Print Bill",
            onPress: () => setShowBillModal(true),
          },
          {
            text: "Done",
            onPress: () => router.back(),
          },
        ],
      );
    }, 2000);
  };

  const BillModal = () => (
    <Modal visible={showBillModal} animationType="slide" transparent={true}>
      <View style={styles.modalContainer}>
        <View style={[styles.modalContent, styles.billModalContent]}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Bill Summary</Text>
            <TouchableOpacity onPress={() => setShowBillModal(false)}>
              <Icon name="close" size={24} color={COLORS.text} />
            </TouchableOpacity>
          </View>

          <ScrollView showsVerticalScrollIndicator={false}>
            <View style={styles.billHeader}>
              <Icon name="receipt" size={40} color={COLORS.primary} />
              <Text style={styles.billHeaderText}>RESTAURANT BILL</Text>
            </View>

            <View style={styles.billInfo}>
              <Text style={styles.billInfoText}>Table: {tableNumber}</Text>
              <Text style={styles.billInfoText}>
                Order: #{order?.order_number || "N/A"}
              </Text>
              <Text style={styles.billInfoText}>
                Date: {new Date().toLocaleDateString()}
              </Text>
              <Text style={styles.billInfoText}>
                Time: {new Date().toLocaleTimeString()}
              </Text>
            </View>

            <View style={styles.billDivider} />

            {order?.items?.map((item, index) => (
              <View key={index} style={styles.billItem}>
                <View style={styles.billItemLeft}>
                  <Text style={styles.billItemQuantity}>{item.quantity}x</Text>
                  <Text style={styles.billItemName}>
                    {item.menu_item_details?.name || item.name}
                  </Text>
                </View>
                <Text style={styles.billItemPrice}>
                  {formatCurrency(item.unit_price * item.quantity)}
                </Text>
              </View>
            ))}

            <View style={styles.billDivider} />

            <View style={styles.billTotalRow}>
              <Text style={styles.billTotalLabel}>Subtotal</Text>
              <Text style={styles.billTotalValue}>
                {formatCurrency(order?.subtotal)}
              </Text>
            </View>
            <View style={styles.billTotalRow}>
              <Text style={styles.billTotalLabel}>GST (10%)</Text>
              <Text style={styles.billTotalValue}>
                {formatCurrency(order?.tax_amount)}
              </Text>
            </View>
            <View style={[styles.billTotalRow, styles.billGrandTotal]}>
              <Text style={styles.billGrandTotalLabel}>TOTAL</Text>
              <Text style={styles.billGrandTotalValue}>
                {formatCurrency(order?.grand_total)}
              </Text>
            </View>
          </ScrollView>

          <View style={styles.modalFooter}>
            <Button
              title="Share Bill"
              variant="outline"
              onPress={() => {}}
              style={styles.modalButton}
            />
            <Button
              title="Print Bill"
              onPress={() => {
                setShowBillModal(false);
                Alert.alert("Print", "Printing bill...");
              }}
              style={styles.modalButton}
            />
          </View>
        </View>
      </View>
    </Modal>
  );

  const PaymentModal = () => (
    <Modal visible={showPaymentModal} animationType="slide" transparent={true}>
      <View style={styles.modalContainer}>
        <View style={styles.modalContent}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Payment</Text>
            <TouchableOpacity onPress={() => setShowPaymentModal(false)}>
              <Icon name="close" size={24} color={COLORS.text} />
            </TouchableOpacity>
          </View>

          <View style={styles.paymentAmount}>
            <Text style={styles.paymentAmountLabel}>Total Amount</Text>
            <Text style={styles.paymentAmountValue}>
              {formatCurrency(order?.grand_total)}
            </Text>
          </View>

          <Text style={styles.paymentMethodTitle}>Select Payment Method</Text>

          {["qr", "cash", "card"].map((method) => (
            <TouchableOpacity
              key={method}
              style={[
                styles.paymentMethodCard,
                paymentMethod === method && styles.paymentMethodSelected,
              ]}
              onPress={() => setPaymentMethod(method)}
            >
              <View
                style={[
                  styles.paymentIcon,
                  {
                    backgroundColor:
                      method === "qr"
                        ? COLORS.info + "20"
                        : method === "cash"
                          ? COLORS.success + "20"
                          : COLORS.warning + "20",
                  },
                ]}
              >
                <Icon
                  name={
                    method === "qr"
                      ? "qrcode-scan"
                      : method === "cash"
                        ? "cash"
                        : "credit-card"
                  }
                  size={24}
                  color={
                    method === "qr"
                      ? COLORS.info
                      : method === "cash"
                        ? COLORS.success
                        : COLORS.warning
                  }
                />
              </View>
              <View style={styles.paymentMethodInfo}>
                <Text
                  style={[
                    styles.paymentMethodName,
                    paymentMethod === method && styles.methodTextSelected,
                  ]}
                >
                  {method === "qr"
                    ? "QR Code"
                    : method === "cash"
                      ? "Cash"
                      : "Card"}
                </Text>
                <Text
                  style={[
                    styles.paymentMethodDesc,
                    paymentMethod === method && styles.methodTextSelected,
                  ]}
                >
                  {method === "qr"
                    ? "Scan with any UPI app"
                    : method === "cash"
                      ? "Pay with cash"
                      : "Credit/Debit Card"}
                </Text>
              </View>
              {paymentMethod === method && (
                <Icon name="check-circle" size={24} color={COLORS.success} />
              )}
            </TouchableOpacity>
          ))}

          {paymentMethod === "qr" && (
            <View style={styles.qrContainer}>
              <View style={styles.qrPlaceholder}>
                <Icon name="qrcode" size={100} color={COLORS.primary} />
              </View>
              <Text style={styles.qrText}>Scan this QR code to pay</Text>
            </View>
          )}

          <View style={styles.modalFooter}>
            <Button
              title="Cancel"
              variant="outline"
              onPress={() => setShowPaymentModal(false)}
              style={styles.modalButton}
            />
            <Button
              title={`Pay ${formatCurrency(order?.grand_total)}`}
              onPress={handlePayment}
              loading={processingPayment}
              style={styles.modalButton}
            />
          </View>
        </View>
      </View>
    </Modal>
  );

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={COLORS.primary} />
        <Text style={styles.loadingText}>Loading order details...</Text>
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Icon name="arrow-left" size={24} color={COLORS.text} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Table {tableNumber}</Text>
        <TouchableOpacity onPress={() => setShowBillModal(true)}>
          <Icon name="receipt" size={24} color={COLORS.primary} />
        </TouchableOpacity>
      </View>

      {/* Status Card */}
      <View style={[styles.statusCard, SHADOWS.light]}>
        <View style={styles.statusHeader}>
          <Text style={styles.statusLabel}>Order Status:</Text>
          <View
            style={[
              styles.statusBadge,
              { backgroundColor: getStatusColor(order?.order_status) + "20" },
            ]}
          >
            <Icon
              name={getStatusIcon(order?.order_status)}
              size={14}
              color={getStatusColor(order?.order_status)}
            />
            <Text
              style={[
                styles.statusText,
                { color: getStatusColor(order?.order_status) },
              ]}
            >
              {getStatusText(order?.order_status)}
            </Text>
          </View>
        </View>
        {order?.order_number && (
          <Text style={styles.orderNumber}>Order #{order.order_number}</Text>
        )}
      </View>

      {!order ? (
        <View style={styles.emptyContainer}>
          <Icon name="food-off" size={64} color={COLORS.gray} />
          <Text style={styles.emptyTitle}>No Active Order</Text>
          <Text style={styles.emptyText}>This table has no active order</Text>
          <Button
            title="Take New Order"
            onPress={() =>
              router.push({
                pathname: "/waiter/table-menu",
                params: { tableId, tableNumber },
              })
            }
            style={styles.newOrderButton}
          />
        </View>
      ) : (
        <ScrollView
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
          }
        >
          {/* Order Items */}
          <View style={styles.orderItemsCard}>
            <Text style={styles.sectionTitle}>Order Items</Text>
            {order?.items?.map((item, index) => (
              <View key={index} style={styles.orderItem}>
                <View style={styles.orderItemInfo}>
                  <Text style={styles.orderItemQuantity}>{item.quantity}x</Text>
                  <Text style={styles.orderItemName}>
                    {item.menu_item_details?.name || item.name}
                  </Text>
                </View>
                <Text style={styles.orderItemPrice}>
                  {formatCurrency(item.unit_price * item.quantity)}
                </Text>
              </View>
            ))}
          </View>

          {/* Bill Summary */}
          <View style={styles.billCard}>
            <Text style={styles.sectionTitle}>Bill Summary</Text>
            <View style={styles.billRow}>
              <Text style={styles.billLabel}>Subtotal</Text>
              <Text style={styles.billValue}>
                {formatCurrency(order?.subtotal)}
              </Text>
            </View>
            <View style={styles.billRow}>
              <Text style={styles.billLabel}>GST (10%)</Text>
              <Text style={styles.billValue}>
                {formatCurrency(order?.tax_amount)}
              </Text>
            </View>
            <View style={[styles.billRow, styles.totalRow]}>
              <Text style={styles.totalLabel}>Total</Text>
              <Text style={styles.totalValue}>
                {formatCurrency(order?.grand_total)}
              </Text>
            </View>
          </View>

          {/* Order Timeline */}
          {order?.created_at && (
            <View style={styles.timelineCard}>
              <Text style={styles.sectionTitle}>Order Timeline</Text>
              <View style={styles.timelineItem}>
                <Icon name="clock-outline" size={20} color={COLORS.primary} />
                <View style={styles.timelineContent}>
                  <Text style={styles.timelineLabel}>Order Placed</Text>
                  <Text style={styles.timelineTime}>
                    {formatTime(order.created_at)}
                  </Text>
                </View>
              </View>
            </View>
          )}

          {/* Action Buttons */}
          <View style={styles.actionContainer}>
            <Button
              title="Pay Now"
              onPress={() => setShowPaymentModal(true)}
              size="large"
              style={styles.payButton}
            />
            <Button
              title="View Bill"
              variant="outline"
              onPress={() => setShowBillModal(true)}
              size="large"
              style={styles.viewBillButton}
            />
          </View>
        </ScrollView>
      )}

      <BillModal />
      <PaymentModal />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  loadingContainer: { flex: 1, justifyContent: "center", alignItems: "center" },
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
    borderBottomWidth: 1,
    borderBottomColor: COLORS.gray + "20",
  },
  headerTitle: {
    fontSize: SIZES.large,
    fontFamily: FONTS.bold,
    color: COLORS.text,
  },
  statusCard: {
    backgroundColor: COLORS.white,
    margin: SIZES.medium,
    padding: SIZES.medium,
    borderRadius: SIZES.base * 2,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  statusHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: SIZES.small,
  },
  statusLabel: {
    fontSize: SIZES.font,
    color: COLORS.text,
    fontFamily: FONTS.medium,
  },
  statusBadge: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: SIZES.small,
    paddingVertical: 4,
    borderRadius: SIZES.base,
    gap: 4,
  },
  statusText: { fontSize: 10, fontFamily: FONTS.medium },
  orderNumber: { fontSize: SIZES.small, color: COLORS.textLight },
  emptyContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: SIZES.large,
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
    marginBottom: SIZES.large,
  },
  newOrderButton: { minWidth: 200 },
  orderItemsCard: {
    backgroundColor: COLORS.white,
    marginHorizontal: SIZES.medium,
    marginBottom: SIZES.medium,
    padding: SIZES.medium,
    borderRadius: SIZES.base * 2,
  },
  sectionTitle: {
    fontSize: SIZES.medium,
    fontFamily: FONTS.bold,
    color: COLORS.text,
    marginBottom: SIZES.medium,
  },
  orderItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: SIZES.small,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.gray + "20",
  },
  orderItemInfo: {
    flexDirection: "row",
    alignItems: "center",
    gap: SIZES.small,
  },
  orderItemQuantity: {
    fontSize: SIZES.font,
    fontFamily: FONTS.bold,
    color: COLORS.primary,
    width: 40,
  },
  orderItemName: { fontSize: SIZES.font, color: COLORS.text, flex: 1 },
  orderItemPrice: {
    fontSize: SIZES.font,
    fontFamily: FONTS.medium,
    color: COLORS.text,
  },
  billCard: {
    backgroundColor: COLORS.white,
    marginHorizontal: SIZES.medium,
    marginBottom: SIZES.medium,
    padding: SIZES.medium,
    borderRadius: SIZES.base * 2,
  },
  billRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: SIZES.small,
  },
  billLabel: { fontSize: SIZES.font, color: COLORS.textLight },
  billValue: { fontSize: SIZES.font, color: COLORS.text },
  totalRow: {
    borderTopWidth: 1,
    borderTopColor: COLORS.gray + "20",
    marginTop: SIZES.small,
    paddingTop: SIZES.medium,
  },
  totalLabel: {
    fontSize: SIZES.medium,
    fontFamily: FONTS.bold,
    color: COLORS.text,
  },
  totalValue: {
    fontSize: SIZES.large,
    fontFamily: FONTS.bold,
    color: COLORS.primary,
  },
  timelineCard: {
    backgroundColor: COLORS.white,
    marginHorizontal: SIZES.medium,
    marginBottom: SIZES.medium,
    padding: SIZES.medium,
    borderRadius: SIZES.base * 2,
  },
  timelineItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: SIZES.medium,
  },
  timelineContent: { flex: 1 },
  timelineLabel: { fontSize: SIZES.font, color: COLORS.text },
  timelineTime: { fontSize: SIZES.small, color: COLORS.textLight },
  actionContainer: {
    padding: SIZES.medium,
    gap: SIZES.small,
    marginBottom: SIZES.medium,
  },
  payButton: { marginBottom: SIZES.small },
  viewBillButton: {},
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
  billModalContent: { maxHeight: "80%" },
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
  modalFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: SIZES.medium,
    gap: SIZES.small,
  },
  modalButton: { flex: 1 },
  billHeader: { alignItems: "center", marginBottom: SIZES.medium },
  billHeaderText: {
    fontSize: SIZES.large,
    fontFamily: FONTS.bold,
    color: COLORS.primary,
    marginTop: SIZES.small,
  },
  billInfo: { marginBottom: SIZES.medium },
  billInfoText: { fontSize: SIZES.font, color: COLORS.text, marginVertical: 2 },
  billDivider: {
    height: 1,
    backgroundColor: COLORS.gray + "20",
    marginVertical: SIZES.small,
  },
  billItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 4,
  },
  billItemLeft: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
    gap: SIZES.small,
  },
  billItemQuantity: {
    fontSize: SIZES.font,
    color: COLORS.primary,
    fontFamily: FONTS.bold,
    width: 40,
  },
  billItemName: { fontSize: SIZES.font, color: COLORS.text, flex: 1 },
  billItemPrice: {
    fontSize: SIZES.font,
    color: COLORS.text,
    fontFamily: FONTS.medium,
  },
  billTotalRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 4,
  },
  billTotalLabel: { fontSize: SIZES.font, color: COLORS.textLight },
  billTotalValue: { fontSize: SIZES.font, color: COLORS.text },
  billGrandTotal: {
    marginTop: SIZES.small,
    paddingTop: SIZES.small,
    borderTopWidth: 1,
    borderTopColor: COLORS.gray + "20",
  },
  billGrandTotalLabel: {
    fontSize: SIZES.medium,
    fontFamily: FONTS.bold,
    color: COLORS.text,
  },
  billGrandTotalValue: {
    fontSize: SIZES.large,
    fontFamily: FONTS.bold,
    color: COLORS.primary,
  },
  paymentAmount: { alignItems: "center", marginBottom: SIZES.large },
  paymentAmountLabel: { fontSize: SIZES.font, color: COLORS.textLight },
  paymentAmountValue: {
    fontSize: 40,
    fontFamily: FONTS.bold,
    color: COLORS.primary,
    marginTop: SIZES.small,
  },
  paymentMethodTitle: {
    fontSize: SIZES.medium,
    fontFamily: FONTS.bold,
    color: COLORS.text,
    marginBottom: SIZES.medium,
  },
  paymentMethodCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: COLORS.surface,
    padding: SIZES.medium,
    borderRadius: SIZES.base * 2,
    marginBottom: SIZES.small,
    borderWidth: 1,
    borderColor: COLORS.gray + "20",
  },
  paymentMethodSelected: {
    borderColor: COLORS.primary,
    backgroundColor: COLORS.primary + "10",
  },
  paymentIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: "center",
    alignItems: "center",
    marginRight: SIZES.medium,
  },
  paymentMethodInfo: { flex: 1 },
  paymentMethodName: {
    fontSize: SIZES.font,
    fontFamily: FONTS.medium,
    color: COLORS.text,
  },
  paymentMethodDesc: { fontSize: SIZES.small, color: COLORS.textLight },
  methodTextSelected: { color: COLORS.white },
  qrContainer: { alignItems: "center", marginVertical: SIZES.medium },
  qrPlaceholder: {
    width: 150,
    height: 150,
    backgroundColor: COLORS.white,
    borderRadius: SIZES.base * 2,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 1,
    borderColor: COLORS.gray + "20",
    borderStyle: "dashed",
  },
  qrText: {
    fontSize: SIZES.small,
    color: COLORS.textLight,
    marginTop: SIZES.small,
  },
});
