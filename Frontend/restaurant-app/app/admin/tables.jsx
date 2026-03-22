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
  Share,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Icon from "react-native-vector-icons/MaterialCommunityIcons";
import { COLORS, SIZES, FONTS, SHADOWS } from "../../constants/theme";
import { useRouter } from "expo-router";
import { adminAPI } from "../../api/admin";
import Button from "../../components/Button";

export default function AdminTablesScreen() {
  const router = useRouter();
  const [tables, setTables] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalVisible, setModalVisible] = useState(false);
  const [editingTable, setEditingTable] = useState(null);
  const [formData, setFormData] = useState({
    table_number: "",
    capacity: "4",
    location: "indoor",
    status: "available",
  });

  useEffect(() => {
    loadTables();
  }, []);

  const loadTables = async () => {
    setLoading(true);
    try {
      const data = await adminAPI.getTables();
      setTables(data);
    } catch (error) {
      Alert.alert("Error", "Failed to load tables");
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    if (!formData.table_number || !formData.capacity) {
      Alert.alert("Error", "Please fill required fields");
      return;
    }

    try {
      if (editingTable) {
        await adminAPI.updateTable(editingTable.id, formData);
        Alert.alert("Success", "Table updated successfully");
      } else {
        await adminAPI.createTable(formData);
        Alert.alert("Success", "Table created successfully");
      }
      setModalVisible(false);
      resetForm();
      loadTables();
    } catch (error) {
      Alert.alert("Error", error.message || "Operation failed");
    }
  };

  const handleDelete = (tableId) => {
    Alert.alert(
      "Confirm Delete",
      "Are you sure you want to delete this table?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: async () => {
            try {
              await adminAPI.deleteTable(tableId);
              loadTables();
              Alert.alert("Success", "Table deleted successfully");
            } catch (error) {
              Alert.alert("Error", "Failed to delete table");
            }
          },
        },
      ],
    );
  };

  const shareQR = async (table) => {
    try {
      await Share.share({
        message: `Table ${table.table_number} QR Code: ${table.qr_code}`,
        title: `QR Code for Table ${table.table_number}`,
      });
    } catch (error) {
      Alert.alert("Error", "Failed to share QR code");
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case "available":
        return COLORS.success;
      case "occupied":
        return COLORS.warning;
      case "reserved":
        return COLORS.info;
      case "cleaning":
        return COLORS.secondary;
      default:
        return COLORS.gray;
    }
  };

  const openEditModal = (table) => {
    setEditingTable(table);
    setFormData({
      table_number: table.table_number,
      capacity: table.capacity.toString(),
      location: table.location,
      status: table.status,
    });
    setModalVisible(true);
  };

  const resetForm = () => {
    setEditingTable(null);
    setFormData({
      table_number: "",
      capacity: "4",
      location: "indoor",
      status: "available",
    });
  };

  const renderTableItem = ({ item }) => (
    <View style={[styles.tableCard, SHADOWS.light]}>
      <View style={styles.tableHeader}>
        <Text style={styles.tableNumber}>Table {item.table_number}</Text>
        <View
          style={[
            styles.statusBadge,
            { backgroundColor: getStatusColor(item.status) + "20" },
          ]}
        >
          <Text
            style={[styles.statusText, { color: getStatusColor(item.status) }]}
          >
            {item.status.toUpperCase()}
          </Text>
        </View>
      </View>

      <View style={styles.tableDetails}>
        <Text style={styles.detailText}>Capacity: {item.capacity} persons</Text>
        <Text style={styles.detailText}>Location: {item.location}</Text>
      </View>

      <View style={styles.tableActions}>
        <TouchableOpacity
          style={[styles.actionButton, { backgroundColor: COLORS.primary }]}
          onPress={() => openEditModal(item)}
        >
          <Icon name="pencil" size={16} color={COLORS.white} />
          <Text style={styles.actionText}>Edit</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.actionButton, { backgroundColor: COLORS.info }]}
          onPress={() => shareQR(item)}
        >
          <Icon name="qrcode" size={16} color={COLORS.white} />
          <Text style={styles.actionText}>QR</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.actionButton, { backgroundColor: COLORS.error }]}
          onPress={() => handleDelete(item.id)}
        >
          <Icon name="delete" size={16} color={COLORS.white} />
          <Text style={styles.actionText}>Delete</Text>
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
        <Text style={styles.headerTitle}>Table Management</Text>
        <TouchableOpacity
          onPress={() => {
            resetForm();
            setModalVisible(true);
          }}
        >
          <Icon name="plus" size={24} color={COLORS.primary} />
        </TouchableOpacity>
      </View>

      {/* Tables List */}
      <FlatList
        data={tables}
        renderItem={renderTableItem}
        keyExtractor={(item) => item.id.toString()}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        refreshing={loading}
        onRefresh={loadTables}
      />

      {/* Add/Edit Modal */}
      <Modal visible={modalVisible} animationType="slide" transparent={true}>
        <View style={styles.modalContainer}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>
                {editingTable ? "Edit Table" : "Add New Table"}
              </Text>
              <TouchableOpacity
                onPress={() => {
                  setModalVisible(false);
                  resetForm();
                }}
              >
                <Icon name="close" size={24} color={COLORS.text} />
              </TouchableOpacity>
            </View>

            {/* Form Fields */}
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Table Number *</Text>
              <TextInput
                style={styles.input}
                value={formData.table_number}
                onChangeText={(text) =>
                  setFormData({ ...formData, table_number: text })
                }
                placeholder="Enter table number"
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Capacity *</Text>
              <TextInput
                style={styles.input}
                value={formData.capacity}
                onChangeText={(text) =>
                  setFormData({ ...formData, capacity: text })
                }
                placeholder="Enter capacity"
                keyboardType="numeric"
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Location</Text>
              <View style={styles.radioGroup}>
                {["indoor", "outdoor", "balcony", "private"].map((loc) => (
                  <TouchableOpacity
                    key={loc}
                    style={styles.radioButton}
                    onPress={() => setFormData({ ...formData, location: loc })}
                  >
                    <View
                      style={[
                        styles.radioCircle,
                        formData.location === loc && styles.radioSelected,
                      ]}
                    />
                    <Text style={styles.radioLabel}>
                      {loc.charAt(0).toUpperCase() + loc.slice(1)}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Status</Text>
              <View style={styles.radioGroup}>
                {["available", "occupied", "reserved", "cleaning"].map(
                  (status) => (
                    <TouchableOpacity
                      key={status}
                      style={styles.radioButton}
                      onPress={() =>
                        setFormData({ ...formData, status: status })
                      }
                    >
                      <View
                        style={[
                          styles.radioCircle,
                          formData.status === status && styles.radioSelected,
                        ]}
                      />
                      <Text style={styles.radioLabel}>
                        {status.charAt(0).toUpperCase() + status.slice(1)}
                      </Text>
                    </TouchableOpacity>
                  ),
                )}
              </View>
            </View>

            <View style={styles.modalFooter}>
              <Button
                title="Cancel"
                variant="outline"
                onPress={() => {
                  setModalVisible(false);
                  resetForm();
                }}
                style={styles.modalButton}
              />
              <Button
                title="Save"
                onPress={handleSave}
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
  container: { flex: 1, backgroundColor: COLORS.background },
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
  listContent: { padding: SIZES.medium },
  tableCard: {
    backgroundColor: COLORS.white,
    padding: SIZES.medium,
    borderRadius: SIZES.base * 2,
    marginBottom: SIZES.medium,
  },
  tableHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: SIZES.small,
  },
  tableNumber: {
    fontSize: SIZES.large,
    fontFamily: FONTS.bold,
    color: COLORS.text,
  },
  statusBadge: {
    paddingHorizontal: SIZES.small,
    paddingVertical: 4,
    borderRadius: SIZES.base,
  },
  statusText: { fontSize: 10, fontFamily: FONTS.medium },
  tableDetails: { marginBottom: SIZES.medium },
  detailText: { fontSize: SIZES.font, color: COLORS.text, marginVertical: 2 },
  tableActions: {
    flexDirection: "row",
    justifyContent: "flex-end",
    gap: SIZES.small,
  },
  actionButton: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: SIZES.medium,
    paddingVertical: SIZES.small,
    borderRadius: SIZES.base,
    gap: 4,
  },
  actionText: {
    color: COLORS.white,
    fontSize: SIZES.small,
    fontFamily: FONTS.medium,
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
  inputGroup: { marginBottom: SIZES.medium },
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
  radioGroup: { flexDirection: "row", flexWrap: "wrap", gap: SIZES.medium },
  radioButton: { flexDirection: "row", alignItems: "center" },
  radioCircle: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: COLORS.primary,
    marginRight: 4,
  },
  radioSelected: { backgroundColor: COLORS.primary },
  radioLabel: { fontSize: SIZES.small, color: COLORS.text },
  modalFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: SIZES.medium,
    gap: SIZES.small,
  },
  modalButton: { flex: 1 },
});
