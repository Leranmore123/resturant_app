import React, { useEffect, useState } from "react";
import { View, Text, StyleSheet, TouchableOpacity } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Icon from "react-native-vector-icons/MaterialCommunityIcons";
import { COLORS, SIZES, FONTS, SHADOWS } from "../constants/theme";
import { useRouter, useLocalSearchParams } from "expo-router";
import Button from "../components/Button";

const OrderSuccessScreen = () => {
  const router = useRouter();
  const params = useLocalSearchParams();
  const [orderNumber, setOrderNumber] = useState("");

  useEffect(() => {
    const num =
      params.orderId || "ORD" + Math.floor(10000 + Math.random() * 90000);
    setOrderNumber(num);
  }, []);

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <View style={styles.iconContainer}>
          <Icon name="check-circle" size={100} color={COLORS.success} />
        </View>

        <Text style={styles.title}>Order Placed Successfully!</Text>
        <Text style={styles.orderNumber}>Order #{orderNumber}</Text>

        {params.paymentMethod === "razorpay" ? (
          <Text style={styles.paymentMethod}>
            Paid via Razorpay • ₹{params.amount}
          </Text>
        ) : (
          <Text style={styles.paymentMethod}>
            Cash on Delivery • ₹{params.amount}
          </Text>
        )}

        <Text style={styles.message}>
          Thank you for your order. We'll start preparing it right away.
        </Text>

        <View style={[styles.infoCard, SHADOWS.light]}>
          <View style={styles.infoRow}>
            <Icon name="clock-outline" size={20} color={COLORS.primary} />
            <Text style={styles.infoText}>
              Estimated delivery: 30-45 minutes
            </Text>
          </View>
          <View style={styles.infoRow}>
            <Icon name="phone-outline" size={20} color={COLORS.primary} />
            <Text style={styles.infoText}>Call us: +91 12345 67890</Text>
          </View>
        </View>

        <View style={styles.buttonContainer}>
          <Button
            title="Track Order"
            onPress={() => router.push("/orders")}
            size="large"
            style={styles.trackButton}
          />
          <Button
            title="Back to Home"
            variant="outline"
            onPress={() => router.push("/(tabs)")}
            size="large"
          />
        </View>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  content: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: SIZES.large,
  },
  iconContainer: {
    marginBottom: SIZES.xxLarge,
  },
  title: {
    fontSize: SIZES.xxLarge,
    fontFamily: FONTS.bold,
    color: COLORS.text,
    textAlign: "center",
    marginBottom: SIZES.small,
  },
  orderNumber: {
    fontSize: SIZES.medium,
    fontFamily: FONTS.medium,
    color: COLORS.primary,
    marginBottom: 4,
  },
  paymentMethod: {
    fontSize: SIZES.small,
    color: COLORS.textLight,
    marginBottom: SIZES.medium,
  },
  message: {
    fontSize: SIZES.font,
    color: COLORS.textLight,
    textAlign: "center",
    marginBottom: SIZES.xlarge,
    lineHeight: 22,
  },
  infoCard: {
    backgroundColor: COLORS.white,
    borderRadius: SIZES.base * 2,
    padding: SIZES.medium,
    width: "100%",
    marginBottom: SIZES.xlarge,
  },
  infoRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: SIZES.small,
    gap: SIZES.small,
  },
  infoText: {
    fontSize: SIZES.font,
    color: COLORS.text,
    fontFamily: FONTS.medium,
  },
  buttonContainer: {
    width: "100%",
    gap: SIZES.medium,
  },
  trackButton: {
    marginBottom: SIZES.small,
  },
});

export default OrderSuccessScreen;
