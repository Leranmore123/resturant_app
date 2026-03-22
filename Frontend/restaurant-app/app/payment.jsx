import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Alert,
  Modal,
  FlatList,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Icon from "react-native-vector-icons/MaterialCommunityIcons";
import { COLORS, SIZES, FONTS, SHADOWS } from "../constants/theme";
import { useRouter } from "expo-router";
import { useCart } from "../context/CartProvider";
import { useAuth } from "../context/AuthContext";
import Button from "../components/Button";
import RazorpayCheckout from "react-native-razorpay";
import { paymentsAPI } from "../api/payments";
import { ordersAPI } from "../api/orders";

const PaymentScreen = () => {
  const router = useRouter();
  const { getCartTotal, clearCart, cartItems } = useCart();
  const { user } = useAuth();
  const [selectedMethod, setSelectedMethod] = useState("cod");
  const [loading, setLoading] = useState(false);
  const [addressModal, setAddressModal] = useState(false);
  const [selectedAddress, setSelectedAddress] = useState(null);
  const [razorpayKey, setRazorpayKey] = useState(null);

  // Mock addresses - આ તમારા API થી લાવશો
  const [addresses, setAddresses] = useState([
    {
      id: 1,
      type: "Home",
      address: "123 Main Street, New York, NY 10001",
      isDefault: true,
    },
    {
      id: 2,
      type: "Office",
      address: "456 Business Ave, New York, NY 10002",
      isDefault: false,
    },
  ]);

  useEffect(() => {
    // Razorpay Key ID મેળવો
    loadRazorpayKey();
  }, []);

  const loadRazorpayKey = async () => {
    try {
      const response = await paymentsAPI.getRazorpayKey();
      setRazorpayKey(response.key_id);
    } catch (error) {
      console.error("Error loading Razorpay key:", error);
    }
  };

  const total = getCartTotal();
  const tax = total * 0.1; // 10% GST
  const deliveryFee = 2.99;
  const grandTotal = total + tax + deliveryFee;

  const paymentMethods = [
    {
      id: "cod",
      name: "Cash on Delivery",
      icon: "cash",
      description: "Pay when you receive",
    },
    {
      id: "razorpay",
      name: "Razorpay",
      icon: "credit-card",
      description: "Credit/Debit Card, UPI, NetBanking",
    },
  ];

  const createOrderInBackend = async (method, paymentId = null) => {
    try {
      // method ને backend માટે યોગ્ય બનાવો
      let backendMethod = method;
      if (method === "razorpay") {
        backendMethod = "online";
      } else if (method === "cod") {
        backendMethod = "cash";
      }

      const orderData = {
        delivery_address: selectedAddress.address,
        contact_phone: user?.phone || "9999999999",
        payment_method: backendMethod,
        items: cartItems.map((item) => ({
          menu_item_id: item.id,
          quantity: item.quantity,
          special_requests: "",
        })),
      };

      console.log("Creating order:", orderData);
      const orderResponse = await ordersAPI.createOrder(orderData);
      console.log("Order created:", orderResponse);

      return orderResponse;
    } catch (error) {
      console.error("Order creation error:", error);
      throw error;
    }
  };

  const handleRazorpayPayment = async () => {
    if (!selectedAddress) {
      Alert.alert("Error", "Please select delivery address");
      return;
    }

    if (!razorpayKey) {
      Alert.alert("Error", "Razorpay not configured");
      return;
    }

    // Check if Razorpay is available
    console.log("RazorpayCheckout:", RazorpayCheckout);

    if (!RazorpayCheckout) {
      Alert.alert(
        "Razorpay Error",
        "Razorpay is not available. Please use Cash on Delivery.",
        [{ text: "OK" }],
      );
      return;
    }

    setLoading(true);

    try {
      // Step 1: Backend માં Razorpay order બનાવો
      console.log("Creating Razorpay order for amount:", grandTotal);
      const razorpayOrder = await paymentsAPI.createRazorpayOrder(
        grandTotal,
        "INR",
      );

      console.log("Razorpay order response:", razorpayOrder);

      if (!razorpayOrder.success) {
        Alert.alert("Error", "Failed to create payment order");
        setLoading(false);
        return;
      }

      // Calculate amount in paise (Razorpay expects amount in paise)
      const amountInPaise = Math.round(grandTotal * 100);

      // Step 2: Razorpay Checkout ખોલો
      var options = {
        description: "Restaurant Order Payment",
        image: "https://cdn-icons-png.flaticon.com/512/3135/3135715.png",
        currency: razorpayOrder.currency,
        key: razorpayOrder.key_id,
        amount: amountInPaise.toString(),
        name: "Restaurant App",
        order_id: razorpayOrder.order_id,
        prefill: {
          email: user?.email || "customer@example.com",
          contact: user?.phone || "9999999999",
          name: user?.first_name + " " + user?.last_name || "Customer",
        },
        theme: { color: COLORS.primary },
        modal: {
          ondismiss: () => {
            console.log("Payment cancelled");
            setLoading(false);
          },
        },
      };

      console.log("Opening Razorpay with options:", options);

      // RazorpayCheckout.open ને try-catch માં લપેટો
      RazorpayCheckout.open(options)
        .then(async (data) => {
          console.log("Payment success data:", data);

          // Step 3: પેમેન્ટ સફળ - Backend માં વેરિફાય કરો
          const verifyData = {
            razorpay_order_id: data.razorpay_order_id,
            razorpay_payment_id: data.razorpay_payment_id,
            razorpay_signature: data.razorpay_signature,
          };

          console.log("Verifying payment:", verifyData);
          const verifyResponse = await paymentsAPI.verifyPayment(verifyData);

          console.log("Verify response:", verifyResponse);

          if (verifyResponse.success) {
            // Step 4: ઓર્ડર બનાવો
            await createOrderInBackend("razorpay", data.razorpay_payment_id);

            // Step 5: સફળતા
            clearCart();
            router.push({
              pathname: "/order-success",
              params: {
                orderId: "ORD" + Math.floor(Math.random() * 10000),
                paymentMethod: "Razorpay",
                amount: grandTotal.toFixed(2),
                paymentId: data.razorpay_payment_id,
              },
            });
          } else {
            Alert.alert("Payment Failed", "Payment verification failed");
            setLoading(false);
          }
        })
        .catch((error) => {
          console.log("Payment error details:", error);

          let errorMessage = "Something went wrong. Please try again.";
          if (error.code === "BAD_REQUEST_ERROR") {
            errorMessage = "Payment failed. Please check your payment details.";
          } else if (error.code === "NETWORK_ERROR") {
            errorMessage =
              "Network error. Please check your internet connection.";
          } else if (error.description) {
            errorMessage = error.description;
          }

          Alert.alert("Payment Failed", errorMessage);
          setLoading(false);
        });
    } catch (error) {
      console.error("Razorpay error:", error);
      Alert.alert("Error", error.message || "Payment processing failed");
      setLoading(false);
    }
  };

  const handleCODOrder = () => {
    if (!selectedAddress) {
      Alert.alert("Error", "Please select delivery address");
      return;
    }

    Alert.alert(
      "Confirm Order",
      `Total Amount: ₹${grandTotal.toFixed(2)}\n\nPay with Cash on Delivery`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Place Order",
          onPress: async () => {
            setLoading(true);
            try {
              await createOrderInBackend("cod");
              clearCart();
              router.push({
                pathname: "/order-success",
                params: {
                  orderId: "ORD" + Math.floor(Math.random() * 10000),
                  paymentMethod: "Cash on Delivery",
                  amount: grandTotal.toFixed(2),
                },
              });
            } catch (error) {
              Alert.alert("Error", "Failed to place order");
            } finally {
              setLoading(false);
            }
          },
        },
      ],
    );
  };

  const handlePayment = () => {
    if (!selectedAddress) {
      Alert.alert("Error", "Please select delivery address");
      return;
    }

    if (selectedMethod === "razorpay") {
      handleRazorpayPayment();
    } else {
      handleCODOrder();
    }
  };

  const AddressItem = ({ item, onSelect, isSelected }) => (
    <TouchableOpacity
      style={[
        styles.addressItem,
        isSelected && styles.addressItemSelected,
        SHADOWS.light,
      ]}
      onPress={() => {
        onSelect(item);
        setAddressModal(false);
      }}
    >
      <View style={styles.addressHeader}>
        <View style={styles.addressTypeContainer}>
          <Icon
            name={item.type === "Home" ? "home" : "office-building"}
            size={20}
            color={isSelected ? COLORS.white : COLORS.primary}
          />
          <Text
            style={[
              styles.addressType,
              isSelected && styles.addressTextSelected,
            ]}
          >
            {item.type}
          </Text>
          {item.isDefault && (
            <View
              style={[
                styles.defaultBadge,
                isSelected && styles.defaultBadgeSelected,
              ]}
            >
              <Text
                style={[
                  styles.defaultText,
                  isSelected && styles.defaultTextSelected,
                ]}
              >
                DEFAULT
              </Text>
            </View>
          )}
        </View>
        {isSelected && (
          <Icon name="check-circle" size={24} color={COLORS.white} />
        )}
      </View>
      <Text
        style={[styles.addressText, isSelected && styles.addressTextSelected]}
      >
        {item.address}
      </Text>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Icon name="arrow-left" size={24} color={COLORS.text} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Payment</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Delivery Address */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Delivery Address</Text>
            <TouchableOpacity onPress={() => router.push("/addresses")}>
              <Text style={styles.addText}>+ Add New</Text>
            </TouchableOpacity>
          </View>

          <TouchableOpacity
            style={[styles.addressCard, SHADOWS.light]}
            onPress={() => setAddressModal(true)}
          >
            {selectedAddress ? (
              <View>
                <View style={styles.selectedAddressHeader}>
                  <View style={styles.addressTypeContainer}>
                    <Icon
                      name={
                        selectedAddress.type === "Home"
                          ? "home"
                          : "office-building"
                      }
                      size={20}
                      color={COLORS.primary}
                    />
                    <Text style={styles.selectedAddressType}>
                      {selectedAddress.type}
                    </Text>
                    {selectedAddress.isDefault && (
                      <View style={styles.defaultBadge}>
                        <Text style={styles.defaultText}>DEFAULT</Text>
                      </View>
                    )}
                  </View>
                  <Icon name="chevron-down" size={20} color={COLORS.gray} />
                </View>
                <Text style={styles.selectedAddressText}>
                  {selectedAddress.address}
                </Text>
              </View>
            ) : (
              <View style={styles.selectAddress}>
                <Icon name="map-marker" size={24} color={COLORS.gray} />
                <Text style={styles.selectAddressText}>
                  Select Delivery Address
                </Text>
                <Icon name="chevron-right" size={20} color={COLORS.gray} />
              </View>
            )}
          </TouchableOpacity>
        </View>

        {/* Order Summary */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Order Summary</Text>
          <View style={styles.summaryCard}>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Subtotal</Text>
              <Text style={styles.summaryValue}>₹{total.toFixed(2)}</Text>
            </View>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>GST (10%)</Text>
              <Text style={styles.summaryValue}>₹{tax.toFixed(2)}</Text>
            </View>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Delivery Fee</Text>
              <Text style={styles.summaryValue}>₹{deliveryFee.toFixed(2)}</Text>
            </View>
            <View style={[styles.summaryRow, styles.totalRow]}>
              <Text style={styles.totalLabel}>Total Amount</Text>
              <Text style={styles.totalAmount}>₹{grandTotal.toFixed(2)}</Text>
            </View>
          </View>
        </View>

        {/* Payment Methods */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Select Payment Method</Text>
          {paymentMethods.map((method) => (
            <TouchableOpacity
              key={method.id}
              style={[
                styles.methodCard,
                selectedMethod === method.id && styles.methodCardSelected,
                SHADOWS.light,
              ]}
              onPress={() => setSelectedMethod(method.id)}
            >
              <View
                style={[
                  styles.methodIcon,
                  selectedMethod === method.id && styles.methodIconSelected,
                ]}
              >
                <Icon
                  name={method.icon}
                  size={24}
                  color={
                    selectedMethod === method.id ? COLORS.white : COLORS.primary
                  }
                />
              </View>
              <View style={styles.methodInfo}>
                <Text
                  style={[
                    styles.methodName,
                    selectedMethod === method.id && styles.methodTextSelected,
                  ]}
                >
                  {method.name}
                </Text>
                <Text
                  style={[
                    styles.methodDescription,
                    selectedMethod === method.id && styles.methodTextSelected,
                  ]}
                >
                  {method.description}
                </Text>
              </View>
              {selectedMethod === method.id && (
                <Icon name="check-circle" size={24} color={COLORS.white} />
              )}
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>

      {/* Pay Button */}
      <View style={styles.footer}>
        <Button
          title={`Pay ₹${grandTotal.toFixed(2)}`}
          onPress={handlePayment}
          loading={loading}
          size="large"
          disabled={!selectedAddress}
        />
      </View>

      {/* Address Selection Modal */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={addressModal}
        onRequestClose={() => setAddressModal(false)}
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Select Address</Text>
              <TouchableOpacity onPress={() => setAddressModal(false)}>
                <Icon name="close" size={24} color={COLORS.text} />
              </TouchableOpacity>
            </View>

            <FlatList
              data={addresses}
              renderItem={({ item }) => (
                <AddressItem
                  item={item}
                  isSelected={selectedAddress?.id === item.id}
                  onSelect={setSelectedAddress}
                />
              )}
              keyExtractor={(item) => item.id.toString()}
              contentContainerStyle={styles.addressList}
              showsVerticalScrollIndicator={false}
            />

            <View style={styles.modalFooter}>
              <Button
                title="Add New Address"
                variant="outline"
                onPress={() => {
                  setAddressModal(false);
                  router.push("/addresses");
                }}
              />
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
};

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
  section: {
    padding: SIZES.medium,
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: SIZES.small,
  },
  sectionTitle: {
    fontSize: SIZES.medium,
    fontFamily: FONTS.bold,
    color: COLORS.text,
  },
  addText: {
    fontSize: SIZES.small,
    color: COLORS.primary,
    fontFamily: FONTS.medium,
  },
  addressCard: {
    backgroundColor: COLORS.white,
    borderRadius: SIZES.base * 2,
    padding: SIZES.medium,
  },
  selectAddress: {
    flexDirection: "row",
    alignItems: "center",
    gap: SIZES.small,
  },
  selectAddressText: {
    flex: 1,
    fontSize: SIZES.font,
    color: COLORS.textLight,
  },
  selectedAddressHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: SIZES.small,
  },
  addressTypeContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: SIZES.small,
  },
  selectedAddressType: {
    fontSize: SIZES.font,
    fontFamily: FONTS.bold,
    color: COLORS.text,
  },
  defaultBadge: {
    backgroundColor: COLORS.success + "20",
    paddingHorizontal: SIZES.small,
    paddingVertical: 2,
    borderRadius: SIZES.base,
  },
  defaultText: {
    fontSize: 10,
    color: COLORS.success,
    fontFamily: FONTS.bold,
  },
  selectedAddressText: {
    fontSize: SIZES.font,
    color: COLORS.text,
    lineHeight: 20,
  },
  summaryCard: {
    backgroundColor: COLORS.white,
    borderRadius: SIZES.base * 2,
    padding: SIZES.medium,
  },
  summaryRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: SIZES.small,
  },
  summaryLabel: {
    fontSize: SIZES.font,
    color: COLORS.textLight,
  },
  summaryValue: {
    fontSize: SIZES.font,
    color: COLORS.text,
    fontFamily: FONTS.medium,
  },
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
  totalAmount: {
    fontSize: SIZES.large,
    fontFamily: FONTS.bold,
    color: COLORS.primary,
  },
  methodCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: COLORS.white,
    borderRadius: SIZES.base * 2,
    padding: SIZES.medium,
    marginBottom: SIZES.small,
  },
  methodCardSelected: {
    backgroundColor: COLORS.primary,
  },
  methodIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: COLORS.surface,
    justifyContent: "center",
    alignItems: "center",
    marginRight: SIZES.medium,
  },
  methodIconSelected: {
    backgroundColor: "rgba(255,255,255,0.2)",
  },
  methodInfo: {
    flex: 1,
  },
  methodName: {
    fontSize: SIZES.font,
    fontFamily: FONTS.bold,
    color: COLORS.text,
  },
  methodDescription: {
    fontSize: SIZES.small,
    color: COLORS.textLight,
    marginTop: 2,
  },
  methodTextSelected: {
    color: COLORS.white,
  },
  footer: {
    padding: SIZES.medium,
    borderTopWidth: 1,
    borderTopColor: COLORS.gray + "20",
    backgroundColor: COLORS.white,
  },
  modalContainer: {
    flex: 1,
    justifyContent: "flex-end",
    backgroundColor: "rgba(0,0,0,0.5)",
  },
  modalContent: {
    backgroundColor: COLORS.white,
    borderTopLeftRadius: SIZES.base * 3,
    borderTopRightRadius: SIZES.base * 3,
    padding: SIZES.medium,
    maxHeight: "80%",
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingBottom: SIZES.medium,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.gray + "20",
  },
  modalTitle: {
    fontSize: SIZES.large,
    fontFamily: FONTS.bold,
    color: COLORS.text,
  },
  addressList: {
    paddingVertical: SIZES.medium,
  },
  addressItem: {
    backgroundColor: COLORS.white,
    borderRadius: SIZES.base * 2,
    padding: SIZES.medium,
    marginBottom: SIZES.small,
    borderWidth: 1,
    borderColor: COLORS.gray + "20",
  },
  addressItemSelected: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  addressHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: SIZES.small,
  },
  addressType: {
    fontSize: SIZES.font,
    fontFamily: FONTS.bold,
    color: COLORS.text,
  },
  addressText: {
    fontSize: SIZES.font,
    color: COLORS.text,
  },
  addressTextSelected: {
    color: COLORS.white,
  },
  defaultBadgeSelected: {
    backgroundColor: "rgba(255,255,255,0.2)",
  },
  defaultTextSelected: {
    color: COLORS.white,
  },
  modalFooter: {
    paddingTop: SIZES.medium,
    borderTopWidth: 1,
    borderTopColor: COLORS.gray + "20",
  },
});

export default PaymentScreen;
