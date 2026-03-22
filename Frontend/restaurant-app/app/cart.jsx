import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Image,
  TouchableOpacity,
  TextInput,
  Alert,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Icon from "react-native-vector-icons/MaterialCommunityIcons";
import { COLORS, SIZES, FONTS, SHADOWS } from "../constants/theme";
import { useRouter } from "expo-router";
import { useCart } from "../context/CartProvider";
import { useAuth } from "../context/AuthContext";
import Button from "../components/Button";
import { ordersAPI } from "../api/orders";

const CartScreen = () => {
  const router = useRouter();
  const { isAuthenticated } = useAuth();
  const {
    cartItems,
    specialInstructions,
    setSpecialInstructions,
    updateQuantity,
    removeFromCart,
    clearCart,
    getCartTotal,
    getItemCount,
  } = useCart();

  const [loading, setLoading] = useState(false);

  const subtotal = getCartTotal();
  const tax = subtotal * 0.1; // 10% GST
  const deliveryFee = 2.99;
  const total = subtotal + tax + deliveryFee;

  const handleCheckout = () => {
    if (!isAuthenticated) {
      router.push("/login");
      return;
    }

    if (cartItems.length === 0) {
      Alert.alert("Cart Empty", "Please add items to cart");
      return;
    }

    // Payment screen પર જાઓ
    router.push({
      pathname: "/payment",
      params: {
        total: total.toFixed(2),
        subtotal: subtotal.toFixed(2),
        tax: tax.toFixed(2),
        deliveryFee: deliveryFee.toFixed(2),
      },
    });
  };

  const CartItem = ({ item }) => (
    <View style={[styles.cartItem, SHADOWS.light]}>
      <Image source={{ uri: item.image }} style={styles.itemImage} />
      <View style={styles.itemDetails}>
        <Text style={styles.itemName}>{item.name}</Text>
        <Text style={styles.itemPrice}>₹{item.price}</Text>

        <View style={styles.quantityControls}>
          <TouchableOpacity
            style={styles.quantityButton}
            onPress={() =>
              updateQuantity(item.id, item.quantity - 1, item.options)
            }
          >
            <Icon name="minus" size={16} color={COLORS.primary} />
          </TouchableOpacity>
          <Text style={styles.quantity}>{item.quantity}</Text>
          <TouchableOpacity
            style={styles.quantityButton}
            onPress={() =>
              updateQuantity(item.id, item.quantity + 1, item.options)
            }
          >
            <Icon name="plus" size={16} color={COLORS.primary} />
          </TouchableOpacity>
        </View>
      </View>
      <TouchableOpacity
        style={styles.removeButton}
        onPress={() => removeFromCart(item.id, item.options)}
      >
        <Icon name="close" size={20} color={COLORS.error} />
      </TouchableOpacity>
    </View>
  );

  if (cartItems.length === 0) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()}>
            <Icon name="arrow-left" size={24} color={COLORS.text} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Your Cart</Text>
          <View style={{ width: 24 }} />
        </View>
        <View style={styles.emptyCart}>
          <Icon name="cart-off" size={80} color={COLORS.gray} />
          <Text style={styles.emptyCartTitle}>Your cart is empty</Text>
          <Button
            title="Browse Menu"
            onPress={() => router.push("/menu")}
            style={styles.browseButton}
          />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Icon name="arrow-left" size={24} color={COLORS.text} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Your Cart ({getItemCount()})</Text>
        <TouchableOpacity onPress={clearCart}>
          <Icon name="delete-outline" size={24} color={COLORS.error} />
        </TouchableOpacity>
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Cart Items */}
        <View style={styles.cartItemsContainer}>
          {cartItems.map((item, index) => (
            <CartItem key={index} item={item} />
          ))}
        </View>

        {/* Special Instructions */}
        <View style={styles.instructionsContainer}>
          <Text style={styles.sectionTitle}>Special Instructions</Text>
          <TextInput
            style={styles.instructionsInput}
            placeholder="Add notes for restaurant..."
            value={specialInstructions}
            onChangeText={setSpecialInstructions}
            multiline
            numberOfLines={3}
            textAlignVertical="top"
          />
        </View>

        {/* Bill Details */}
        <View style={styles.billContainer}>
          <Text style={styles.sectionTitle}>Bill Details</Text>

          <View style={styles.billRow}>
            <Text style={styles.billLabel}>Subtotal</Text>
            <Text style={styles.billValue}>₹{subtotal.toFixed(2)}</Text>
          </View>

          <View style={styles.billRow}>
            <Text style={styles.billLabel}>GST (10%)</Text>
            <Text style={styles.billValue}>₹{tax.toFixed(2)}</Text>
          </View>

          <View style={styles.billRow}>
            <Text style={styles.billLabel}>Delivery Fee</Text>
            <Text style={styles.billValue}>₹{deliveryFee.toFixed(2)}</Text>
          </View>

          <View style={[styles.billRow, styles.totalRow]}>
            <Text style={styles.totalLabel}>Total</Text>
            <Text style={styles.totalValue}>₹{total.toFixed(2)}</Text>
          </View>
        </View>
      </ScrollView>

      {/* Checkout Button */}
      <View style={styles.footer}>
        <Button
          title={`Proceed to Pay ₹${total.toFixed(2)}`}
          onPress={handleCheckout}
          loading={loading}
          size="large"
        />
      </View>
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
  cartItemsContainer: {
    padding: SIZES.medium,
  },
  cartItem: {
    flexDirection: "row",
    backgroundColor: COLORS.white,
    borderRadius: SIZES.base * 2,
    padding: SIZES.small,
    marginBottom: SIZES.medium,
  },
  itemImage: {
    width: 80,
    height: 80,
    borderRadius: SIZES.base * 2,
  },
  itemDetails: {
    flex: 1,
    marginLeft: SIZES.small,
  },
  itemName: {
    fontSize: SIZES.font,
    fontFamily: FONTS.bold,
    color: COLORS.text,
  },
  itemPrice: {
    fontSize: SIZES.medium,
    fontFamily: FONTS.bold,
    color: COLORS.primary,
    marginTop: 4,
  },
  quantityControls: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: SIZES.small,
  },
  quantityButton: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: COLORS.surface,
    justifyContent: "center",
    alignItems: "center",
  },
  quantity: {
    fontSize: SIZES.font,
    fontFamily: FONTS.medium,
    marginHorizontal: SIZES.small,
    minWidth: 30,
    textAlign: "center",
  },
  removeButton: {
    padding: SIZES.small,
  },
  instructionsContainer: {
    padding: SIZES.medium,
  },
  sectionTitle: {
    fontSize: SIZES.medium,
    fontFamily: FONTS.bold,
    color: COLORS.text,
    marginBottom: SIZES.small,
  },
  instructionsInput: {
    backgroundColor: COLORS.surface,
    borderRadius: SIZES.base * 2,
    padding: SIZES.medium,
    fontSize: SIZES.font,
    color: COLORS.text,
    height: 80,
  },
  billContainer: {
    padding: SIZES.medium,
    backgroundColor: COLORS.surface,
    marginHorizontal: SIZES.medium,
    marginBottom: SIZES.medium,
    borderRadius: SIZES.base * 2,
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
  totalValue: {
    fontSize: SIZES.large,
    fontFamily: FONTS.bold,
    color: COLORS.primary,
  },
  footer: {
    padding: SIZES.medium,
    borderTopWidth: 1,
    borderTopColor: COLORS.gray + "20",
    backgroundColor: COLORS.white,
  },
  emptyCart: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: SIZES.extraLarge * 2,
  },
  emptyCartTitle: {
    fontSize: SIZES.large,
    fontFamily: FONTS.bold,
    color: COLORS.text,
    marginTop: SIZES.medium,
    marginBottom: SIZES.large,
  },
  browseButton: {
    minWidth: 200,
  },
});

export default CartScreen;
