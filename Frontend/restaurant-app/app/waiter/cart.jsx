import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Icon from "react-native-vector-icons/MaterialCommunityIcons";
import { COLORS, SIZES, FONTS, SHADOWS } from "../../constants/theme";
import { useRouter, useLocalSearchParams } from "expo-router";
import { tablesAPI } from "../../api/tables";
import Button from "../../components/Button";

export default function CartScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const [cart, setCart] = useState(JSON.parse(params.cart || "[]"));
  const tableId = params.tableId;
  const tableNumber = params.tableNumber;

  const updateQuantity = (itemId, change) => {
    setCart((prev) =>
      prev
        .map((item) => {
          if (item.id === itemId) {
            const newQty = item.quantity + change;
            return newQty > 0 ? { ...item, quantity: newQty } : null;
          }
          return item;
        })
        .filter(Boolean),
    );
  };

  const removeItem = (itemId) => {
    setCart((prev) => prev.filter((item) => item.id !== itemId));
  };

  const getSubtotal = () => {
    return cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  };

  const getTax = () => getSubtotal() * 0.1;
  const getTotal = () => getSubtotal() + getTax();

  const handlePlaceOrder = async () => {
    try {
      const orderData = {
        customer_name: "Guest",
        customer_count: 1,
        items: cart.map((item) => ({
          menu_item_id: item.id,
          quantity: item.quantity,
          special_requests: "",
        })),
      };

      const response = await tablesAPI.createTableOrder(tableId, orderData);

      if (response.success) {
        Alert.alert("Success", "Order sent to kitchen");
        router.push({
          pathname: "/waiter/table-order",
          params: { tableId, tableNumber },
        });
      } else {
        Alert.alert("Error", response.error || "Failed to place order");
      }
    } catch (error) {
      Alert.alert("Error", "Failed to place order");
    }
  };

  const handlePayNow = () => {
    router.push({
      pathname: "/waiter/payment",
      params: {
        tableId,
        tableNumber,
        total: getTotal().toFixed(2),
        cart: JSON.stringify(cart),
      },
    });
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Icon name="arrow-left" size={24} color={COLORS.text} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Cart - Table {tableNumber}</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Cart Items */}
        <View style={styles.cartItems}>
          {cart.map((item) => (
            <View key={item.id} style={[styles.cartItem, SHADOWS.light]}>
              <View style={styles.itemInfo}>
                <Text style={styles.itemName}>{item.name}</Text>
                <Text style={styles.itemPrice}>₹{item.price}</Text>
              </View>
              <View style={styles.itemActions}>
                <TouchableOpacity onPress={() => updateQuantity(item.id, -1)}>
                  <Icon name="minus-circle" size={28} color={COLORS.primary} />
                </TouchableOpacity>
                <Text style={styles.quantity}>{item.quantity}</Text>
                <TouchableOpacity onPress={() => updateQuantity(item.id, 1)}>
                  <Icon name="plus-circle" size={28} color={COLORS.primary} />
                </TouchableOpacity>
                <TouchableOpacity onPress={() => removeItem(item.id)}>
                  <Icon name="delete" size={24} color={COLORS.error} />
                </TouchableOpacity>
              </View>
            </View>
          ))}
        </View>

        {/* Bill Summary */}
        <View style={[styles.billCard, SHADOWS.light]}>
          <Text style={styles.billTitle}>Bill Summary</Text>

          <View style={styles.billRow}>
            <Text style={styles.billLabel}>Subtotal</Text>
            <Text style={styles.billValue}>₹{getSubtotal().toFixed(2)}</Text>
          </View>

          <View style={styles.billRow}>
            <Text style={styles.billLabel}>GST (10%)</Text>
            <Text style={styles.billValue}>₹{getTax().toFixed(2)}</Text>
          </View>

          <View style={[styles.billRow, styles.totalRow]}>
            <Text style={styles.totalLabel}>Total</Text>
            <Text style={styles.totalValue}>₹{getTotal().toFixed(2)}</Text>
          </View>
        </View>
      </ScrollView>

      {/* Action Buttons */}
      <View style={styles.footer}>
        <Button
          title="Place Order"
          onPress={handlePlaceOrder}
          style={styles.orderButton}
        />
        <Button
          title="Pay Now"
          onPress={handlePayNow}
          variant="secondary"
          style={styles.payButton}
        />
      </View>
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
  headerTitle: {
    fontSize: SIZES.large,
    fontFamily: FONTS.bold,
    color: COLORS.text,
  },
  cartItems: {
    padding: SIZES.medium,
  },
  cartItem: {
    backgroundColor: COLORS.white,
    padding: SIZES.medium,
    borderRadius: SIZES.base * 2,
    marginBottom: SIZES.small,
  },
  itemInfo: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: SIZES.small,
  },
  itemName: {
    fontSize: SIZES.medium,
    fontFamily: FONTS.medium,
    color: COLORS.text,
  },
  itemPrice: {
    fontSize: SIZES.medium,
    fontFamily: FONTS.bold,
    color: COLORS.primary,
  },
  itemActions: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "flex-end",
    gap: SIZES.medium,
  },
  quantity: {
    fontSize: SIZES.large,
    fontFamily: FONTS.medium,
    color: COLORS.text,
    minWidth: 30,
    textAlign: "center",
  },
  billCard: {
    backgroundColor: COLORS.white,
    margin: SIZES.medium,
    padding: SIZES.medium,
    borderRadius: SIZES.base * 2,
  },
  billTitle: {
    fontSize: SIZES.medium,
    fontFamily: FONTS.bold,
    color: COLORS.text,
    marginBottom: SIZES.medium,
  },
  billRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: SIZES.small,
  },
  billLabel: {
    fontSize: SIZES.font,
    color: COLORS.textLight,
  },
  billValue: {
    fontSize: SIZES.font,
    color: COLORS.text,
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
  totalValue: {
    fontSize: SIZES.large,
    fontFamily: FONTS.bold,
    color: COLORS.primary,
  },
  footer: {
    flexDirection: "row",
    padding: SIZES.medium,
    gap: SIZES.small,
    borderTopWidth: 1,
    borderTopColor: COLORS.gray + "20",
  },
  orderButton: {
    flex: 1,
  },
  payButton: {
    flex: 1,
  },
});
