import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Icon from "react-native-vector-icons/MaterialCommunityIcons";
import { COLORS, SIZES, FONTS, SHADOWS } from "../../constants/theme";
import { useLocalSearchParams, useRouter } from "expo-router";
import { ordersAPI } from "../../api/orders";

const OrderTrackingScreen = () => {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadOrder();
  }, [id]);

  const loadOrder = async () => {
    setLoading(true);
    try {
      const data = await ordersAPI.getOrder(id);
      setOrder(data);
    } catch (error) {
      console.error("Error loading order:", error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status) => {
    const colors = {
      pending: COLORS.warning,
      confirmed: COLORS.info,
      preparing: COLORS.secondary,
      ready: COLORS.success,
      delivered: COLORS.success,
      out_for_delivery: COLORS.primary,
    };
    return colors[status] || COLORS.gray;
  };

  const getStatusIcon = (status) => {
    const icons = {
      pending: "clock-outline",
      confirmed: "check-circle-outline",
      preparing: "food",
      ready: "package-variant",
      out_for_delivery: "truck-delivery",
      delivered: "home",
    };
    return icons[status] || "help-circle";
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
      day: "numeric",
      month: "short",
    });
  };

  const steps = [
    { key: "confirmed", label: "Order Confirmed" },
    { key: "preparing", label: "Preparing" },
    { key: "ready", label: "Ready" },
    { key: "out_for_delivery", label: "Out for Delivery" },
    { key: "delivered", label: "Delivered" },
  ];

  const getCurrentStep = () => {
    if (!order) return 0;
    const status = order.order_status;
    const index = steps.findIndex((step) => step.key === status);
    return index >= 0 ? index : 0;
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={COLORS.primary} />
      </View>
    );
  }

  if (!order) {
    return (
      <View style={styles.errorContainer}>
        <Icon name="alert-circle" size={64} color={COLORS.error} />
        <Text style={styles.errorText}>Order not found</Text>
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()}>
            <Icon name="arrow-left" size={24} color={COLORS.text} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Track Order</Text>
          <View style={{ width: 24 }} />
        </View>

        {/* Order Info */}
        <View style={[styles.orderInfoCard, SHADOWS.medium]}>
          <Text style={styles.orderNumber}>Order #{order.order_number}</Text>
          <View
            style={[
              styles.statusBadge,
              { backgroundColor: getStatusColor(order.order_status) + "20" },
            ]}
          >
            <Icon
              name={getStatusIcon(order.order_status)}
              size={16}
              color={getStatusColor(order.order_status)}
            />
            <Text
              style={[
                styles.statusText,
                { color: getStatusColor(order.order_status) },
              ]}
            >
              {order.order_status.replace("_", " ").toUpperCase()}
            </Text>
          </View>
        </View>

        {/* Progress Tracker */}
        <View style={styles.progressContainer}>
          <Text style={styles.sectionTitle}>Order Progress</Text>
          <View style={[styles.progressCard, SHADOWS.light]}>
            {steps.map((step, index) => {
              const currentStep = getCurrentStep();
              const isCompleted = index <= currentStep;
              const isActive = index === currentStep;

              return (
                <View key={step.key} style={styles.stepContainer}>
                  <View style={styles.stepLeft}>
                    <View
                      style={[
                        styles.stepDot,
                        isCompleted && styles.stepDotCompleted,
                        isActive && styles.stepDotActive,
                      ]}
                    >
                      {isCompleted && (
                        <Icon name="check" size={12} color={COLORS.white} />
                      )}
                    </View>
                    {index < steps.length - 1 && (
                      <View
                        style={[
                          styles.stepLine,
                          isCompleted && styles.stepLineCompleted,
                        ]}
                      />
                    )}
                  </View>
                  <View style={styles.stepContent}>
                    <Text
                      style={[
                        styles.stepLabel,
                        isCompleted && styles.stepLabelCompleted,
                      ]}
                    >
                      {step.label}
                    </Text>
                  </View>
                </View>
              );
            })}
          </View>
        </View>

        {/* Estimated Time */}
        <View style={styles.etaContainer}>
          <View style={[styles.etaCard, SHADOWS.light]}>
            <Icon name="clock-outline" size={32} color={COLORS.primary} />
            <View style={styles.etaInfo}>
              <Text style={styles.etaLabel}>Estimated Delivery</Text>
              <Text style={styles.etaValue}>30-45 minutes</Text>
            </View>
          </View>
        </View>

        {/* Order Details */}
        <View style={styles.detailsContainer}>
          <Text style={styles.sectionTitle}>Order Details</Text>
          <View style={[styles.detailsCard, SHADOWS.light]}>
            {order.items?.map((item, index) => (
              <View key={index} style={styles.detailRow}>
                <Text style={styles.itemQuantity}>{item.quantity}x</Text>
                <Text style={styles.itemName}>
                  {item.menu_item_details?.name}
                </Text>
                <Text style={styles.itemPrice}>₹{item.total_price}</Text>
              </View>
            ))}

            <View style={styles.divider} />

            <View style={styles.totalRow}>
              <Text style={styles.totalLabel}>Subtotal</Text>
              <Text style={styles.totalValue}>₹{order.subtotal}</Text>
            </View>
            <View style={styles.totalRow}>
              <Text style={styles.totalLabel}>GST (10%)</Text>
              <Text style={styles.totalValue}>₹{order.tax_amount}</Text>
            </View>
            <View style={styles.totalRow}>
              <Text style={styles.totalLabel}>Delivery Fee</Text>
              <Text style={styles.totalValue}>₹{order.delivery_charge}</Text>
            </View>
            <View style={[styles.totalRow, styles.grandTotalRow]}>
              <Text style={styles.grandTotalLabel}>Total</Text>
              <Text style={styles.grandTotalValue}>₹{order.grand_total}</Text>
            </View>
          </View>
        </View>

        {/* Delivery Address */}
        <View style={styles.addressContainer}>
          <Text style={styles.sectionTitle}>Delivery Address</Text>
          <View style={[styles.addressCard, SHADOWS.light]}>
            <Icon name="map-marker" size={20} color={COLORS.primary} />
            <Text style={styles.addressText}>{order.delivery_address}</Text>
          </View>
        </View>

        {/* Contact Support */}
        <View style={styles.contactContainer}>
          <TouchableOpacity style={[styles.contactButton, SHADOWS.light]}>
            <Icon name="phone" size={20} color={COLORS.primary} />
            <Text style={styles.contactText}>Call Restaurant</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[styles.contactButton, SHADOWS.light]}>
            <Icon name="chat" size={20} color={COLORS.secondary} />
            <Text style={styles.contactText}>Chat with Support</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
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
  errorContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  errorText: {
    fontSize: SIZES.large,
    color: COLORS.text,
    marginTop: SIZES.medium,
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
  orderInfoCard: {
    backgroundColor: COLORS.white,
    marginHorizontal: SIZES.medium,
    marginVertical: SIZES.small,
    padding: SIZES.medium,
    borderRadius: SIZES.base * 2,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  orderNumber: {
    fontSize: SIZES.medium,
    fontFamily: FONTS.bold,
    color: COLORS.text,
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
  progressContainer: {
    padding: SIZES.medium,
  },
  sectionTitle: {
    fontSize: SIZES.medium,
    fontFamily: FONTS.bold,
    color: COLORS.text,
    marginBottom: SIZES.small,
  },
  progressCard: {
    backgroundColor: COLORS.white,
    borderRadius: SIZES.base * 2,
    padding: SIZES.medium,
  },
  stepContainer: {
    flexDirection: "row",
    minHeight: 50,
  },
  stepLeft: {
    width: 30,
    alignItems: "center",
  },
  stepDot: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: COLORS.surface,
    borderWidth: 2,
    borderColor: COLORS.gray,
    justifyContent: "center",
    alignItems: "center",
    zIndex: 1,
  },
  stepDotCompleted: {
    backgroundColor: COLORS.success,
    borderColor: COLORS.success,
  },
  stepDotActive: {
    borderColor: COLORS.primary,
    borderWidth: 3,
  },
  stepLine: {
    width: 2,
    flex: 1,
    backgroundColor: COLORS.gray + "40",
    marginVertical: 4,
  },
  stepLineCompleted: {
    backgroundColor: COLORS.success,
  },
  stepContent: {
    flex: 1,
    paddingBottom: SIZES.medium,
    justifyContent: "center",
  },
  stepLabel: {
    fontSize: SIZES.font,
    color: COLORS.textLight,
  },
  stepLabelCompleted: {
    color: COLORS.text,
    fontFamily: FONTS.medium,
  },
  etaContainer: {
    paddingHorizontal: SIZES.medium,
    paddingBottom: SIZES.medium,
  },
  etaCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: COLORS.white,
    padding: SIZES.medium,
    borderRadius: SIZES.base * 2,
    gap: SIZES.medium,
  },
  etaInfo: {
    flex: 1,
  },
  etaLabel: {
    fontSize: SIZES.small,
    color: COLORS.textLight,
  },
  etaValue: {
    fontSize: SIZES.large,
    fontFamily: FONTS.bold,
    color: COLORS.text,
  },
  detailsContainer: {
    padding: SIZES.medium,
  },
  detailsCard: {
    backgroundColor: COLORS.white,
    borderRadius: SIZES.base * 2,
    padding: SIZES.medium,
  },
  detailRow: {
    flexDirection: "row",
    paddingVertical: 4,
  },
  itemQuantity: {
    width: 40,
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
  divider: {
    height: 1,
    backgroundColor: COLORS.gray + "20",
    marginVertical: SIZES.medium,
  },
  totalRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 4,
  },
  totalLabel: {
    fontSize: SIZES.font,
    color: COLORS.textLight,
  },
  totalValue: {
    fontSize: SIZES.font,
    color: COLORS.text,
  },
  grandTotalRow: {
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
    fontSize: SIZES.large,
    fontFamily: FONTS.bold,
    color: COLORS.primary,
  },
  addressContainer: {
    padding: SIZES.medium,
  },
  addressCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: COLORS.white,
    padding: SIZES.medium,
    borderRadius: SIZES.base * 2,
    gap: SIZES.small,
  },
  addressText: {
    flex: 1,
    fontSize: SIZES.font,
    color: COLORS.text,
  },
  contactContainer: {
    flexDirection: "row",
    padding: SIZES.medium,
    gap: SIZES.medium,
  },
  contactButton: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: COLORS.white,
    padding: SIZES.medium,
    borderRadius: SIZES.base * 2,
    gap: SIZES.small,
  },
  contactText: {
    fontSize: SIZES.small,
    color: COLORS.text,
    fontFamily: FONTS.medium,
  },
});

export default OrderTrackingScreen;
