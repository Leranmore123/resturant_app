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
import Button from "../../components/Button";

export default function PaymentScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const tableId = params.tableId;
  const tableNumber = params.tableNumber;
  const total = parseFloat(params.total || "0");
  const cart = JSON.parse(params.cart || "[]");

  const [paymentMethod, setPaymentMethod] = useState("qr");
  const [processing, setProcessing] = useState(false);

  const handlePayment = () => {
    setProcessing(true);
    setTimeout(() => {
      setProcessing(false);
      Alert.alert(
        "Payment Successful",
        `₹${total.toFixed(2)} has been paid successfully!`,
        [
          {
            text: "Done",
            onPress: () => router.back(),
          },
        ],
      );
    }, 2000);
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Icon name="arrow-left" size={24} color={COLORS.text} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Payment - Table {tableNumber}</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Amount */}
        <View style={styles.amountCard}>
          <Text style={styles.amountLabel}>Total Amount</Text>
          <Text style={styles.amountValue}>₹{total.toFixed(2)}</Text>
        </View>

        {/* Payment Methods */}
        <View style={styles.methodsContainer}>
          <Text style={styles.methodsTitle}>Select Payment Method</Text>

          <TouchableOpacity
            style={[
              styles.methodCard,
              paymentMethod === "qr" && styles.methodCardSelected,
            ]}
            onPress={() => setPaymentMethod("qr")}
          >
            <View
              style={[
                styles.methodIcon,
                { backgroundColor: COLORS.info + "20" },
              ]}
            >
              <Icon name="qrcode-scan" size={24} color={COLORS.info} />
            </View>
            <View style={styles.methodInfo}>
              <Text
                style={[
                  styles.methodName,
                  paymentMethod === "qr" && styles.methodTextSelected,
                ]}
              >
                QR Code
              </Text>
              <Text
                style={[
                  styles.methodDesc,
                  paymentMethod === "qr" && styles.methodTextSelected,
                ]}
              >
                Scan with any UPI app
              </Text>
            </View>
            {paymentMethod === "qr" && (
              <Icon name="check-circle" size={24} color={COLORS.success} />
            )}
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.methodCard,
              paymentMethod === "cash" && styles.methodCardSelected,
            ]}
            onPress={() => setPaymentMethod("cash")}
          >
            <View
              style={[
                styles.methodIcon,
                { backgroundColor: COLORS.success + "20" },
              ]}
            >
              <Icon name="cash" size={24} color={COLORS.success} />
            </View>
            <View style={styles.methodInfo}>
              <Text
                style={[
                  styles.methodName,
                  paymentMethod === "cash" && styles.methodTextSelected,
                ]}
              >
                Cash
              </Text>
              <Text
                style={[
                  styles.methodDesc,
                  paymentMethod === "cash" && styles.methodTextSelected,
                ]}
              >
                Pay with cash
              </Text>
            </View>
            {paymentMethod === "cash" && (
              <Icon name="check-circle" size={24} color={COLORS.success} />
            )}
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.methodCard,
              paymentMethod === "card" && styles.methodCardSelected,
            ]}
            onPress={() => setPaymentMethod("card")}
          >
            <View
              style={[
                styles.methodIcon,
                { backgroundColor: COLORS.warning + "20" },
              ]}
            >
              <Icon name="credit-card" size={24} color={COLORS.warning} />
            </View>
            <View style={styles.methodInfo}>
              <Text
                style={[
                  styles.methodName,
                  paymentMethod === "card" && styles.methodTextSelected,
                ]}
              >
                Card
              </Text>
              <Text
                style={[
                  styles.methodDesc,
                  paymentMethod === "card" && styles.methodTextSelected,
                ]}
              >
                Credit/Debit Card
              </Text>
            </View>
            {paymentMethod === "card" && (
              <Icon name="check-circle" size={24} color={COLORS.success} />
            )}
          </TouchableOpacity>

          {paymentMethod === "qr" && (
            <View style={styles.qrContainer}>
              <View style={styles.qrPlaceholder}>
                <Icon name="qrcode" size={100} color={COLORS.primary} />
              </View>
              <Text style={styles.qrText}>Scan this QR code to pay</Text>
            </View>
          )}
        </View>
      </ScrollView>

      {/* Pay Button */}
      <View style={styles.footer}>
        <Button
          title={`Pay ₹${total.toFixed(2)}`}
          onPress={handlePayment}
          loading={processing}
          size="large"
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
    borderBottomWidth: 1,
    borderBottomColor: COLORS.gray + "20",
  },
  headerTitle: {
    fontSize: SIZES.large,
    fontFamily: FONTS.bold,
    color: COLORS.text,
  },
  amountCard: {
    backgroundColor: COLORS.primary,
    margin: SIZES.medium,
    padding: SIZES.large,
    borderRadius: SIZES.base * 2,
    alignItems: "center",
  },
  amountLabel: {
    fontSize: SIZES.font,
    color: COLORS.white,
    opacity: 0.9,
  },
  amountValue: {
    fontSize: 48,
    fontFamily: FONTS.bold,
    color: COLORS.white,
    marginTop: SIZES.small,
  },
  methodsContainer: {
    padding: SIZES.medium,
  },
  methodsTitle: {
    fontSize: SIZES.medium,
    fontFamily: FONTS.bold,
    color: COLORS.text,
    marginBottom: SIZES.medium,
  },
  methodCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: COLORS.white,
    padding: SIZES.medium,
    borderRadius: SIZES.base * 2,
    marginBottom: SIZES.small,
    borderWidth: 1,
    borderColor: COLORS.gray + "20",
  },
  methodCardSelected: {
    borderColor: COLORS.primary,
    backgroundColor: COLORS.primary + "10",
  },
  methodIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: "center",
    alignItems: "center",
    marginRight: SIZES.medium,
  },
  methodInfo: {
    flex: 1,
  },
  methodName: {
    fontSize: SIZES.font,
    fontFamily: FONTS.medium,
    color: COLORS.text,
  },
  methodDesc: {
    fontSize: SIZES.small,
    color: COLORS.textLight,
  },
  methodTextSelected: {
    color: COLORS.white,
  },
  qrContainer: {
    alignItems: "center",
    marginTop: SIZES.medium,
  },
  qrPlaceholder: {
    width: 200,
    height: 200,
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
  footer: {
    padding: SIZES.medium,
    borderTopWidth: 1,
    borderTopColor: COLORS.gray + "20",
    backgroundColor: COLORS.white,
  },
});
