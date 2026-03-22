import React, { useState, useEffect } from "react";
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
import { COLORS, SIZES, FONTS, SHADOWS } from "../../constants/theme";
import { useRouter } from "expo-router";
import { adminAPI } from "../../api/admin";
import Button from "../../components/Button";

export default function InventoryScreen() {
  const router = useRouter();
  const [inventory, setInventory] = useState([]);
  const [lowStock, setLowStock] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [selectedItem, setSelectedItem] = useState(null);
  const [updateData, setUpdateData] = useState({
    quantity: "",
    type: "add",
    notes: "",
  });

  useEffect(() => {
    loadInventory();
  }, []);

  const loadInventory = async () => {
    setLoading(true);
    try {
      // બંને API કૉલ્સ એકસાથે કરો
      const [items, low] = await Promise.all([
        adminAPI.getInventory().catch((err) => {
          console.error("Error loading inventory:", err);
          return [];
        }),
        adminAPI.getLowStock().catch((err) => {
          console.error("Error loading low stock:", err);
          return [];
        }),
      ]);

      setInventory(items || []);
      setLowStock(low || []);
    } catch (error) {
      console.error("Error in loadInventory:", error);
      Alert.alert("Error", "Failed to load inventory");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    loadInventory();
  };

  const handleUpdateStock = async () => {
    if (!updateData.quantity || parseFloat(updateData.quantity) <= 0) {
      Alert.alert("Error", "Please enter valid quantity");
      return;
    }

    try {
      const result = await adminAPI.updateInventory(
        selectedItem.id,
        parseFloat(updateData.quantity),
        updateData.type,
        updateData.notes,
      );

      if (result.success) {
        Alert.alert("Success", "Stock updated successfully");
        setModalVisible(false);
        loadInventory();
      } else {
        Alert.alert("Error", result.error || "Failed to update stock");
      }
    } catch (error) {
      console.error("Update error:", error);
      Alert.alert("Error", error.message || "Failed to update stock");
    }
  };

  const openUpdateModal = (item) => {
    setSelectedItem(item);
    setUpdateData({
      quantity: "",
      type: "add",
      notes: "",
    });
    setModalVisible(true);
  };

  const getStatusColor = (item) => {
    if (item.current_quantity <= item.min_quantity) {
      return COLORS.error;
    } else if (item.current_quantity <= item.min_quantity * 1.5) {
      return COLORS.warning;
    }
    return COLORS.success;
  };

  const getStatusText = (item) => {
    if (item.current_quantity <= item.min_quantity) {
      return "LOW STOCK";
    } else if (item.current_quantity <= item.min_quantity * 1.5) {
      return "LOW";
    }
    return "OK";
  };

  const renderInventoryItem = ({ item }) => (
    <View style={[styles.itemCard, SHADOWS.light]}>
      <View style={styles.itemHeader}>
        <View>
          <Text style={styles.itemName}>{item.name}</Text>
          <Text style={styles.itemUnit}>{item.unit}</Text>
        </View>
        <View
          style={[
            styles.statusBadge,
            { backgroundColor: getStatusColor(item) + "20" },
          ]}
        >
          <Text style={[styles.statusText, { color: getStatusColor(item) }]}>
            {getStatusText(item)}
          </Text>
        </View>
      </View>

      <View style={styles.itemDetails}>
        <View style={styles.detailRow}>
          <Text style={styles.detailLabel}>Current Stock:</Text>
          <Text style={styles.detailValue}>
            {item.current_quantity} {item.unit}
          </Text>
        </View>
        <View style={styles.detailRow}>
          <Text style={styles.detailLabel}>Minimum Required:</Text>
          <Text style={styles.detailValue}>
            {item.min_quantity} {item.unit}
          </Text>
        </View>
        {item.current_quantity <= item.min_quantity && (
          <Text style={styles.warningText}>
            Shortage: {item.min_quantity - item.current_quantity} {item.unit}
          </Text>
        )}
      </View>

      <TouchableOpacity
        style={styles.updateButton}
        onPress={() => openUpdateModal(item)}
      >
        <Text style={styles.updateButtonText}>Update Stock</Text>
      </TouchableOpacity>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Icon name="arrow-left" size={24} color={COLORS.text} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Inventory Management</Text>
        <TouchableOpacity onPress={onRefresh}>
          <Icon name="refresh" size={24} color={COLORS.primary} />
        </TouchableOpacity>
      </View>

      {/* Low Stock Alert */}
      {lowStock.length > 0 && (
        <View style={[styles.alertCard, SHADOWS.light]}>
          <Icon name="alert" size={24} color={COLORS.warning} />
          <Text style={styles.alertText}>
            {lowStock.length} item(s) low on stock!
          </Text>
        </View>
      )}

      {/* Inventory List */}
      <FlatList
        data={inventory}
        renderItem={renderInventoryItem}
        keyExtractor={(item) => item.id?.toString() || Math.random().toString()}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        refreshing={refreshing}
        onRefresh={onRefresh}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Icon name="package-variant" size={64} color={COLORS.gray} />
            <Text style={styles.emptyText}>No inventory items found</Text>
          </View>
        }
      />

      {/* Update Stock Modal */}
      <Modal
        visible={modalVisible}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>
                Update Stock - {selectedItem?.name}
              </Text>
              <TouchableOpacity onPress={() => setModalVisible(false)}>
                <Icon name="close" size={24} color={COLORS.text} />
              </TouchableOpacity>
            </View>

            {/* Current Stock Info */}
            {selectedItem && (
              <View style={styles.currentStock}>
                <Text style={styles.currentStockLabel}>Current Stock:</Text>
                <Text style={styles.currentStockValue}>
                  {selectedItem.current_quantity} {selectedItem.unit}
                </Text>
              </View>
            )}

            {/* Action Type */}
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Action Type</Text>
              <View style={styles.radioGroup}>
                {["add", "remove", "adjust"].map((type) => (
                  <TouchableOpacity
                    key={type}
                    style={styles.radioButton}
                    onPress={() => setUpdateData({ ...updateData, type })}
                  >
                    <View
                      style={[
                        styles.radioCircle,
                        updateData.type === type && styles.radioSelected,
                      ]}
                    />
                    <Text style={styles.radioLabel}>
                      {type.charAt(0).toUpperCase() + type.slice(1)}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            {/* Quantity */}
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Quantity *</Text>
              <TextInput
                style={styles.input}
                value={updateData.quantity}
                onChangeText={(text) =>
                  setUpdateData({ ...updateData, quantity: text })
                }
                placeholder="Enter quantity"
                keyboardType="numeric"
                placeholderTextColor={COLORS.gray}
              />
            </View>

            {/* Notes */}
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Notes (Optional)</Text>
              <TextInput
                style={[styles.input, styles.textArea]}
                value={updateData.notes}
                onChangeText={(text) =>
                  setUpdateData({ ...updateData, notes: text })
                }
                placeholder="Add notes..."
                multiline
                numberOfLines={3}
                placeholderTextColor={COLORS.gray}
                textAlignVertical="top"
              />
            </View>

            <View style={styles.modalFooter}>
              <Button
                title="Cancel"
                variant="outline"
                onPress={() => setModalVisible(false)}
                style={styles.modalButton}
              />
              <Button
                title="Update"
                onPress={handleUpdateStock}
                style={styles.modalButton}
              />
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
  alertCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: COLORS.warning + "10",
    margin: SIZES.medium,
    padding: SIZES.medium,
    borderRadius: SIZES.base * 2,
    gap: SIZES.small,
  },
  alertText: {
    fontSize: SIZES.font,
    color: COLORS.warning,
    fontFamily: FONTS.medium,
  },
  listContent: {
    padding: SIZES.medium,
  },
  itemCard: {
    backgroundColor: COLORS.white,
    padding: SIZES.medium,
    borderRadius: SIZES.base * 2,
    marginBottom: SIZES.medium,
  },
  itemHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: SIZES.small,
  },
  itemName: {
    fontSize: SIZES.large,
    fontFamily: FONTS.bold,
    color: COLORS.text,
  },
  itemUnit: {
    fontSize: SIZES.small,
    color: COLORS.textLight,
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
  itemDetails: {
    marginBottom: SIZES.medium,
  },
  detailRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginVertical: 2,
  },
  detailLabel: {
    fontSize: SIZES.font,
    color: COLORS.textLight,
  },
  detailValue: {
    fontSize: SIZES.font,
    color: COLORS.text,
    fontFamily: FONTS.medium,
  },
  warningText: {
    color: COLORS.error,
    fontSize: SIZES.font,
    fontFamily: FONTS.medium,
    marginTop: 4,
  },
  updateButton: {
    backgroundColor: COLORS.primary,
    padding: SIZES.small,
    borderRadius: SIZES.base,
    alignItems: "center",
  },
  updateButtonText: {
    color: COLORS.white,
    fontSize: SIZES.font,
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
  currentStock: {
    flexDirection: "row",
    justifyContent: "space-between",
    backgroundColor: COLORS.surface,
    padding: SIZES.medium,
    borderRadius: SIZES.base * 2,
    marginBottom: SIZES.medium,
  },
  currentStockLabel: {
    fontSize: SIZES.font,
    color: COLORS.text,
  },
  currentStockValue: {
    fontSize: SIZES.font,
    fontFamily: FONTS.bold,
    color: COLORS.primary,
  },
  inputGroup: {
    marginBottom: SIZES.medium,
  },
  label: {
    fontSize: SIZES.font,
    fontFamily: FONTS.medium,
    color: COLORS.text,
    marginBottom: SIZES.small,
  },
  input: {
    backgroundColor: COLORS.surface,
    padding: SIZES.medium,
    borderRadius: SIZES.base * 2,
    fontSize: SIZES.font,
    color: COLORS.text,
  },
  textArea: {
    height: 100,
    textAlignVertical: "top",
  },
  radioGroup: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  radioButton: {
    flexDirection: "row",
    alignItems: "center",
  },
  radioCircle: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: COLORS.primary,
    marginRight: 4,
  },
  radioSelected: {
    backgroundColor: COLORS.primary,
  },
  radioLabel: {
    fontSize: SIZES.small,
    color: COLORS.text,
  },
  modalFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: SIZES.medium,
    gap: SIZES.small,
  },
  modalButton: {
    flex: 1,
  },
});
