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

export default function AddressesScreen() {
  const router = useRouter();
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
  const [modalVisible, setModalVisible] = useState(false);
  const [newAddress, setNewAddress] = useState({
    type: "Home",
    address: "",
  });

  const handleAddAddress = () => {
    setModalVisible(true);
  };

  const handleSaveAddress = () => {
    if (!newAddress.address.trim()) {
      Alert.alert("Error", "Please enter address");
      return;
    }

    const newId = addresses.length + 1;
    setAddresses([
      ...addresses,
      {
        id: newId,
        type: newAddress.type,
        address: newAddress.address,
        isDefault: false,
      },
    ]);

    setModalVisible(false);
    setNewAddress({ type: "Home", address: "" });

    Alert.alert("Success", "Address added successfully");
  };

  const handleEditAddress = (id) => {
    const addressToEdit = addresses.find((addr) => addr.id === id);
    setNewAddress({
      type: addressToEdit.type,
      address: addressToEdit.address,
    });
    // Delete old address and open modal for editing
    setAddresses(addresses.filter((addr) => addr.id !== id));
    setModalVisible(true);
  };

  const handleDeleteAddress = (id) => {
    Alert.alert(
      "Delete Address",
      "Are you sure you want to delete this address?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: () => {
            setAddresses(addresses.filter((addr) => addr.id !== id));
          },
        },
      ],
    );
  };

  const handleSetDefault = (id) => {
    setAddresses(
      addresses.map((addr) => ({
        ...addr,
        isDefault: addr.id === id,
      })),
    );
  };

  const renderAddressItem = ({ item }) => (
    <View style={[styles.addressCard, SHADOWS.light]}>
      <View style={styles.addressHeader}>
        <View style={styles.addressTypeContainer}>
          <Icon
            name={item.type === "Home" ? "home" : "office-building"}
            size={20}
            color={COLORS.primary}
          />
          <Text style={styles.addressType}>{item.type}</Text>
          {item.isDefault && (
            <View style={styles.defaultBadge}>
              <Text style={styles.defaultText}>DEFAULT</Text>
            </View>
          )}
        </View>
        <View style={styles.actionButtons}>
          <TouchableOpacity onPress={() => handleEditAddress(item.id)}>
            <Icon name="pencil" size={20} color={COLORS.primary} />
          </TouchableOpacity>
          <TouchableOpacity onPress={() => handleDeleteAddress(item.id)}>
            <Icon name="delete" size={20} color={COLORS.error} />
          </TouchableOpacity>
        </View>
      </View>

      <Text style={styles.addressText}>{item.address}</Text>

      {!item.isDefault && (
        <TouchableOpacity
          style={styles.setDefaultButton}
          onPress={() => handleSetDefault(item.id)}
        >
          <Text style={styles.setDefaultText}>Set as Default</Text>
        </TouchableOpacity>
      )}
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Icon name="arrow-left" size={24} color={COLORS.text} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>My Addresses</Text>
        <View style={{ width: 24 }} />
      </View>

      {/* Addresses List */}
      <FlatList
        data={addresses}
        renderItem={renderAddressItem}
        keyExtractor={(item) => item.id.toString()}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Icon name="map-marker-off" size={64} color={COLORS.gray} />
            <Text style={styles.emptyText}>No addresses saved</Text>
          </View>
        }
      />

      {/* Add Address Button */}
      <View style={styles.footer}>
        <Button
          title="Add New Address"
          onPress={handleAddAddress}
          size="large"
        />
      </View>

      {/* Add Address Modal */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={modalVisible}
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Add New Address</Text>
              <TouchableOpacity onPress={() => setModalVisible(false)}>
                <Icon name="close" size={24} color={COLORS.text} />
              </TouchableOpacity>
            </View>

            <View style={styles.modalBody}>
              <Text style={styles.label}>Address Type</Text>
              <View style={styles.typeSelector}>
                <TouchableOpacity
                  style={[
                    styles.typeButton,
                    newAddress.type === "Home" && styles.typeButtonActive,
                  ]}
                  onPress={() => setNewAddress({ ...newAddress, type: "Home" })}
                >
                  <Icon
                    name="home"
                    size={20}
                    color={
                      newAddress.type === "Home" ? COLORS.white : COLORS.primary
                    }
                  />
                  <Text
                    style={[
                      styles.typeButtonText,
                      newAddress.type === "Home" && styles.typeButtonTextActive,
                    ]}
                  >
                    Home
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[
                    styles.typeButton,
                    newAddress.type === "Office" && styles.typeButtonActive,
                  ]}
                  onPress={() =>
                    setNewAddress({ ...newAddress, type: "Office" })
                  }
                >
                  <Icon
                    name="office-building"
                    size={20}
                    color={
                      newAddress.type === "Office"
                        ? COLORS.white
                        : COLORS.primary
                    }
                  />
                  <Text
                    style={[
                      styles.typeButtonText,
                      newAddress.type === "Office" &&
                        styles.typeButtonTextActive,
                    ]}
                  >
                    Office
                  </Text>
                </TouchableOpacity>
              </View>

              <Text style={styles.label}>Address</Text>
              <TextInput
                style={styles.addressInput}
                value={newAddress.address}
                onChangeText={(text) =>
                  setNewAddress({ ...newAddress, address: text })
                }
                placeholder="Enter full address"
                placeholderTextColor={COLORS.gray}
                multiline
                numberOfLines={3}
                textAlignVertical="top"
              />

              <View style={styles.modalButtons}>
                <Button
                  title="Cancel"
                  variant="outline"
                  onPress={() => setModalVisible(false)}
                  style={styles.modalButton}
                />
                <Button
                  title="Save"
                  onPress={handleSaveAddress}
                  style={styles.modalButton}
                />
              </View>
            </View>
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
  addressCard: {
    backgroundColor: COLORS.white,
    borderRadius: SIZES.base * 2,
    padding: SIZES.medium,
    marginBottom: SIZES.medium,
  },
  addressHeader: {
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
  addressType: {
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
  actionButtons: {
    flexDirection: "row",
    gap: SIZES.medium,
  },
  addressText: {
    fontSize: SIZES.font,
    color: COLORS.text,
    lineHeight: 20,
    marginBottom: SIZES.small,
  },
  setDefaultButton: {
    alignSelf: "flex-start",
  },
  setDefaultText: {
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
  typeSelector: {
    flexDirection: "row",
    gap: SIZES.medium,
  },
  typeButton: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    padding: SIZES.small,
    borderRadius: SIZES.base * 2,
    borderWidth: 1,
    borderColor: COLORS.primary,
    gap: SIZES.small,
  },
  typeButtonActive: {
    backgroundColor: COLORS.primary,
  },
  typeButtonText: {
    fontSize: SIZES.font,
    color: COLORS.primary,
    fontFamily: FONTS.medium,
  },
  typeButtonTextActive: {
    color: COLORS.white,
  },
  addressInput: {
    backgroundColor: COLORS.surface,
    borderRadius: SIZES.base * 2,
    padding: SIZES.medium,
    fontSize: SIZES.font,
    color: COLORS.text,
    height: 100,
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
