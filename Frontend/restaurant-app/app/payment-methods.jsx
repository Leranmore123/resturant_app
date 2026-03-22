import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Alert,
  Modal,
  TextInput,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Icon from "react-native-vector-icons/MaterialCommunityIcons";
import { COLORS, SIZES, FONTS, SHADOWS } from "../constants/theme";
import { useRouter } from "expo-router";
import Button from "../components/Button";

export default function PaymentMethodsScreen() {
  const router = useRouter();
  const [paymentMethods, setPaymentMethods] = useState([
    {
      id: 1,
      type: "card",
      cardType: "Visa",
      last4: "4242",
      expiry: "12/25",
      cardHolder: "John Doe",
      isDefault: true,
    },
    {
      id: 2,
      type: "card",
      cardType: "Mastercard",
      last4: "8888",
      expiry: "08/24",
      cardHolder: "John Doe",
      isDefault: false,
    },
    {
      id: 3,
      type: "upi",
      upiId: "johndoe@okhdfcbank",
      isDefault: false,
    },
  ]);
  const [modalVisible, setModalVisible] = useState(false);
  const [newMethod, setNewMethod] = useState({
    type: "card",
    cardNumber: "",
    cardHolder: "",
    expiry: "",
    cvv: "",
    upiId: "",
  });
  const [step, setStep] = useState(1);

  const handleAddMethod = () => {
    setModalVisible(true);
    setStep(1);
    setNewMethod({
      type: "card",
      cardNumber: "",
      cardHolder: "",
      expiry: "",
      cvv: "",
      upiId: "",
    });
  };

  const handleSaveMethod = () => {
    if (newMethod.type === "card") {
      if (
        !newMethod.cardNumber ||
        !newMethod.cardHolder ||
        !newMethod.expiry ||
        !newMethod.cvv
      ) {
        Alert.alert("Error", "Please fill all card details");
        return;
      }

      const last4 = newMethod.cardNumber.slice(-4);
      const cardType = getCardType(newMethod.cardNumber);

      setPaymentMethods([
        ...paymentMethods,
        {
          id: paymentMethods.length + 1,
          type: "card",
          cardType,
          last4,
          expiry: newMethod.expiry,
          cardHolder: newMethod.cardHolder,
          isDefault: false,
        },
      ]);
    } else {
      if (!newMethod.upiId) {
        Alert.alert("Error", "Please enter UPI ID");
        return;
      }

      setPaymentMethods([
        ...paymentMethods,
        {
          id: paymentMethods.length + 1,
          type: "upi",
          upiId: newMethod.upiId,
          isDefault: false,
        },
      ]);
    }

    setModalVisible(false);
    Alert.alert("Success", "Payment method added successfully");
  };

  const getCardType = (cardNumber) => {
    const firstDigit = cardNumber[0];
    if (firstDigit === "4") return "Visa";
    if (firstDigit === "5") return "Mastercard";
    if (firstDigit === "3") return "American Express";
    return "Card";
  };

  const handleDeleteMethod = (id) => {
    Alert.alert(
      "Delete Payment Method",
      "Are you sure you want to delete this payment method?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: () => {
            setPaymentMethods(
              paymentMethods.filter((method) => method.id !== id),
            );
          },
        },
      ],
    );
  };

  const handleSetDefault = (id) => {
    setPaymentMethods(
      paymentMethods.map((method) => ({
        ...method,
        isDefault: method.id === id,
      })),
    );
  };

  const formatCardNumber = (text) => {
    const cleaned = text.replace(/\s/g, "");
    const matches = cleaned.match(/\d{4,16}/g);
    const match = (matches && matches[0]) || "";
    const parts = [];

    for (let i = 0; i < match.length; i += 4) {
      parts.push(match.substring(i, i + 4));
    }

    if (parts.length) {
      return parts.join(" ");
    } else {
      return text;
    }
  };

  const renderPaymentMethod = ({ item }) => (
    <View style={[styles.methodCard, SHADOWS.light]}>
      <View style={styles.methodHeader}>
        <View style={styles.methodIcon}>
          {item.type === "card" ? (
            <Icon
              name={item.cardType === "Visa" ? "credit-card" : "credit-card"}
              size={24}
              color={COLORS.primary}
            />
          ) : (
            <Icon name="qrcode" size={24} color={COLORS.primary} />
          )}
        </View>
        <View style={styles.methodInfo}>
          {item.type === "card" ? (
            <>
              <Text style={styles.methodTitle}>
                {item.cardType} •••• {item.last4}
              </Text>
              <Text style={styles.methodSubtitle}>
                Expires {item.expiry} • {item.cardHolder}
              </Text>
            </>
          ) : (
            <>
              <Text style={styles.methodTitle}>UPI</Text>
              <Text style={styles.methodSubtitle}>{item.upiId}</Text>
            </>
          )}
        </View>
        {item.isDefault && (
          <View style={styles.defaultBadge}>
            <Text style={styles.defaultText}>DEFAULT</Text>
          </View>
        )}
      </View>

      <View style={styles.methodActions}>
        {!item.isDefault && (
          <TouchableOpacity
            style={styles.actionButton}
            onPress={() => handleSetDefault(item.id)}
          >
            <Text style={styles.actionText}>Set as Default</Text>
          </TouchableOpacity>
        )}
        <TouchableOpacity
          style={styles.actionButton}
          onPress={() => handleDeleteMethod(item.id)}
        >
          <Icon name="delete" size={20} color={COLORS.error} />
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Icon name="arrow-left" size={24} color={COLORS.text} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Payment Methods</Text>
        <View style={{ width: 24 }} />
      </View>

      {/* Payment Methods List */}
      <FlatList
        data={paymentMethods}
        renderItem={renderPaymentMethod}
        keyExtractor={(item) => item.id.toString()}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Icon name="credit-card-off" size={64} color={COLORS.gray} />
            <Text style={styles.emptyText}>No payment methods saved</Text>
          </View>
        }
      />

      {/* Add Payment Method Button */}
      <View style={styles.footer}>
        <Button
          title="Add Payment Method"
          onPress={handleAddMethod}
          size="large"
        />
      </View>

      {/* Add Payment Method Modal */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={modalVisible}
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Add Payment Method</Text>
              <TouchableOpacity onPress={() => setModalVisible(false)}>
                <Icon name="close" size={24} color={COLORS.text} />
              </TouchableOpacity>
            </View>

            {step === 1 ? (
              <View style={styles.modalBody}>
                <Text style={styles.label}>Select Payment Type</Text>
                <TouchableOpacity
                  style={styles.typeOption}
                  onPress={() => {
                    setNewMethod({ ...newMethod, type: "card" });
                    setStep(2);
                  }}
                >
                  <Icon name="credit-card" size={24} color={COLORS.primary} />
                  <View style={styles.typeInfo}>
                    <Text style={styles.typeTitle}>Credit/Debit Card</Text>
                    <Text style={styles.typeDescription}>
                      Add your card details
                    </Text>
                  </View>
                  <Icon name="chevron-right" size={24} color={COLORS.gray} />
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.typeOption}
                  onPress={() => {
                    setNewMethod({ ...newMethod, type: "upi" });
                    setStep(2);
                  }}
                >
                  <Icon name="qrcode" size={24} color={COLORS.primary} />
                  <View style={styles.typeInfo}>
                    <Text style={styles.typeTitle}>UPI</Text>
                    <Text style={styles.typeDescription}>Add your UPI ID</Text>
                  </View>
                  <Icon name="chevron-right" size={24} color={COLORS.gray} />
                </TouchableOpacity>
              </View>
            ) : (
              <View style={styles.modalBody}>
                {newMethod.type === "card" ? (
                  <>
                    <Text style={styles.label}>Card Number</Text>
                    <TextInput
                      style={styles.input}
                      value={newMethod.cardNumber}
                      onChangeText={(text) =>
                        setNewMethod({
                          ...newMethod,
                          cardNumber: formatCardNumber(text),
                        })
                      }
                      placeholder="1234 5678 9012 3456"
                      keyboardType="numeric"
                      maxLength={19}
                    />

                    <Text style={styles.label}>Card Holder Name</Text>
                    <TextInput
                      style={styles.input}
                      value={newMethod.cardHolder}
                      onChangeText={(text) =>
                        setNewMethod({ ...newMethod, cardHolder: text })
                      }
                      placeholder="John Doe"
                    />

                    <View style={styles.row}>
                      <View style={styles.halfInput}>
                        <Text style={styles.label}>Expiry (MM/YY)</Text>
                        <TextInput
                          style={styles.input}
                          value={newMethod.expiry}
                          onChangeText={(text) =>
                            setNewMethod({ ...newMethod, expiry: text })
                          }
                          placeholder="12/25"
                          maxLength={5}
                        />
                      </View>
                      <View style={styles.halfInput}>
                        <Text style={styles.label}>CVV</Text>
                        <TextInput
                          style={styles.input}
                          value={newMethod.cvv}
                          onChangeText={(text) =>
                            setNewMethod({ ...newMethod, cvv: text })
                          }
                          placeholder="123"
                          keyboardType="numeric"
                          maxLength={3}
                          secureTextEntry
                        />
                      </View>
                    </View>
                  </>
                ) : (
                  <>
                    <Text style={styles.label}>UPI ID</Text>
                    <TextInput
                      style={styles.input}
                      value={newMethod.upiId}
                      onChangeText={(text) =>
                        setNewMethod({ ...newMethod, upiId: text })
                      }
                      placeholder="username@okhdfcbank"
                      autoCapitalize="none"
                    />
                    <Text style={styles.note}>
                      Example: yourname@okhdfcbank, yourname@paytm
                    </Text>
                  </>
                )}

                <View style={styles.modalButtons}>
                  <Button
                    title="Back"
                    variant="outline"
                    onPress={() => setStep(1)}
                    style={styles.modalButton}
                  />
                  <Button
                    title="Save"
                    onPress={handleSaveMethod}
                    style={styles.modalButton}
                  />
                </View>
              </View>
            )}
          </View>
        </View>
      </Modal>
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
  listContent: {
    padding: SIZES.medium,
  },
  methodCard: {
    backgroundColor: COLORS.white,
    borderRadius: SIZES.base * 2,
    padding: SIZES.medium,
    marginBottom: SIZES.medium,
  },
  methodHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: SIZES.small,
  },
  methodIcon: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: COLORS.surface,
    justifyContent: "center",
    alignItems: "center",
    marginRight: SIZES.medium,
  },
  methodInfo: {
    flex: 1,
  },
  methodTitle: {
    fontSize: SIZES.font,
    fontFamily: FONTS.bold,
    color: COLORS.text,
  },
  methodSubtitle: {
    fontSize: SIZES.small,
    color: COLORS.textLight,
    marginTop: 2,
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
  methodActions: {
    flexDirection: "row",
    justifyContent: "flex-end",
    alignItems: "center",
    gap: SIZES.medium,
  },
  actionButton: {
    padding: SIZES.small,
  },
  actionText: {
    fontSize: SIZES.small,
    color: COLORS.primary,
    fontFamily: FONTS.medium,
  },
  emptyContainer: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: SIZES.xxLarge * 2,
  },
  emptyText: {
    fontSize: SIZES.medium,
    color: COLORS.textLight,
    marginTop: SIZES.medium,
  },
  footer: {
    padding: SIZES.medium,
    borderTopWidth: 1,
    borderTopColor: COLORS.gray + "20",
    backgroundColor: COLORS.white,
  },
  modalContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "rgba(0,0,0,0.5)",
  },
  modalContent: {
    width: "90%",
    backgroundColor: COLORS.white,
    borderRadius: SIZES.base * 3,
    padding: SIZES.medium,
    ...SHADOWS.medium,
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
  modalBody: {
    gap: SIZES.medium,
  },
  label: {
    fontSize: SIZES.font,
    fontFamily: FONTS.medium,
    color: COLORS.text,
    marginBottom: 4,
  },
  typeOption: {
    flexDirection: "row",
    alignItems: "center",
    padding: SIZES.medium,
    backgroundColor: COLORS.surface,
    borderRadius: SIZES.base * 2,
    gap: SIZES.medium,
  },
  typeInfo: {
    flex: 1,
  },
  typeTitle: {
    fontSize: SIZES.font,
    fontFamily: FONTS.bold,
    color: COLORS.text,
  },
  typeDescription: {
    fontSize: SIZES.small,
    color: COLORS.textLight,
    marginTop: 2,
  },
  input: {
    backgroundColor: COLORS.surface,
    borderRadius: SIZES.base * 2,
    padding: SIZES.medium,
    fontSize: SIZES.font,
    color: COLORS.text,
  },
  row: {
    flexDirection: "row",
    gap: SIZES.medium,
  },
  halfInput: {
    flex: 1,
  },
  note: {
    fontSize: SIZES.small,
    color: COLORS.textLight,
    fontStyle: "italic",
  },
  modalButtons: {
    flexDirection: "row",
    gap: SIZES.medium,
    marginTop: SIZES.medium,
  },
  modalButton: {
    flex: 1,
  },
});
