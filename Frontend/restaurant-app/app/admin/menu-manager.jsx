import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Image,
  Alert,
  Modal,
  TextInput,
  ScrollView,
  ActivityIndicator,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Icon from "react-native-vector-icons/MaterialCommunityIcons";
import { COLORS, SIZES, FONTS, SHADOWS } from "../../constants/theme";
import { useRouter } from "expo-router";
import { adminAPI } from "../../api/admin";
import { menuAPI } from "../../api/menu";
import * as ImagePicker from "expo-image-picker";
import Button from "../../components/Button";

export default function MenuManager() {
  const router = useRouter();
  const [menuItems, setMenuItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalVisible, setModalVisible] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [formData, setFormData] = useState({
    name: "",
    category_id: "",
    price: "",
    description: "",
    is_available: true,
    is_vegetarian: false,
    is_spicy: false,
    preparation_time: 15,
  });
  const [categories, setCategories] = useState([]);
  const [image, setImage] = useState(null);
  const [loadingCategories, setLoadingCategories] = useState(false);

  useEffect(() => {
    loadMenuItems();
    loadCategories();
  }, []);

  const loadMenuItems = async () => {
    setLoading(true);
    try {
      const data = await adminAPI.getMenuItems();
      console.log("Menu items loaded:", data);
      setMenuItems(data);
    } catch (error) {
      console.error("Error loading menu items:", error);
      Alert.alert("Error", "Failed to load menu items");
    } finally {
      setLoading(false);
    }
  };

  const loadCategories = async () => {
    setLoadingCategories(true);
    try {
      // API થી કેટેગરીઝ લોડ કરો
      const data = await menuAPI.getCategories();
      console.log("Categories loaded from API:", data);

      if (data && data.length > 0) {
        setCategories(data);
      } else {
        // ડિફોલ્ટ કેટેગરીઝ (જો API ન હોય તો)
        console.log("Using default categories");
        setCategories([
          { id: 1, name: "Pizza" },
          { id: 2, name: "Burger" },
          { id: 3, name: "Pasta" },
          { id: 4, name: "Salad" },
          { id: 5, name: "Dessert" },
          { id: 6, name: "Drinks" },
        ]);
      }
    } catch (error) {
      console.error("Error loading categories:", error);
      // ડિફોલ્ટ કેટેગરીઝ
      setCategories([
        { id: 1, name: "Pizza" },
        { id: 2, name: "Burger" },
        { id: 3, name: "Pasta" },
        { id: 4, name: "Salad" },
        { id: 5, name: "Dessert" },
        { id: 6, name: "Drinks" },
      ]);
    } finally {
      setLoadingCategories(false);
    }
  };

  const pickImage = async () => {
    try {
      const permission =
        await ImagePicker.requestMediaLibraryPermissionsAsync();

      if (!permission.granted) {
        Alert.alert("Permission Required", "Please allow access to photos");
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [4, 3],
        quality: 1,
      });

      if (!result.canceled && result.assets?.length > 0) {
        setImage(result.assets[0]);
        console.log("Image selected:", result.assets[0].uri);
      }
    } catch (error) {
      console.log("Image picker error:", error);
      Alert.alert("Error", "Failed to pick image");
    }
  };

  const handleSave = async () => {
    if (!formData.name || !formData.price) {
      Alert.alert("Error", "Please fill required fields (Name and Price)");
      return;
    }

    if (!formData.category_id) {
      Alert.alert("Error", "Please select a category");
      return;
    }

    const form = new FormData();

    // String fields
    form.append("name", formData.name);
    form.append("category_id", parseInt(formData.category_id));
    form.append("price", parseFloat(formData.price));
    form.append("description", formData.description || "");
    form.append("preparation_time", parseInt(formData.preparation_time) || 15);

    // Boolean fields
    form.append("is_available", formData.is_available ? "true" : "false");
    form.append("is_vegetarian", formData.is_vegetarian ? "true" : "false");
    form.append("is_spicy", formData.is_spicy ? "true" : "false");

    console.log("Sending data:", {
      name: formData.name,
      category_id: formData.category_id,
      price: formData.price,
      is_available: formData.is_available,
      is_vegetarian: formData.is_vegetarian,
      is_spicy: formData.is_spicy,
    });

    if (image) {
      const filename = image.uri.split("/").pop();
      const match = /\.(\w+)$/.exec(filename);
      const type = match ? `image/${match[1]}` : "image/jpeg";

      form.append("image", {
        uri: image.uri,
        type: type,
        name: filename,
      });
    }

    try {
      setLoading(true);
      let response;

      if (editingItem) {
        response = await adminAPI.updateMenuItem(editingItem.id, form);
        Alert.alert("Success", "Item updated successfully");
      } else {
        response = await adminAPI.createMenuItem(form);
        Alert.alert("Success", "Item created successfully");
      }

      console.log("Save response:", response);

      setModalVisible(false);
      resetForm();
      loadMenuItems();
    } catch (error) {
      console.error("Save error:", error);
      Alert.alert("Error", error.error || error.message || "Operation failed");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = (itemId) => {
    Alert.alert(
      "Confirm Delete",
      "Are you sure you want to delete this item?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: async () => {
            try {
              setLoading(true);
              await adminAPI.deleteMenuItem(itemId);
              Alert.alert("Success", "Item deleted successfully");
              loadMenuItems();
            } catch (error) {
              console.error("Delete error:", error);
              Alert.alert("Error", "Failed to delete item");
            } finally {
              setLoading(false);
            }
          },
        },
      ],
    );
  };

  const openEditModal = (item) => {
    setEditingItem(item);
    setFormData({
      name: item.name || "",
      category_id: item.category_id ? String(item.category_id) : "",
      price: item.price ? String(item.price) : "",
      description: item.description || "",
      is_available: item.is_available !== undefined ? item.is_available : true,
      is_vegetarian: item.is_vegetarian || false,
      is_spicy: item.is_spicy || false,
      preparation_time: item.preparation_time || 15,
    });
    setImage(null);
    setModalVisible(true);
  };

  const resetForm = () => {
    setEditingItem(null);
    setFormData({
      name: "",
      category_id: "",
      price: "",
      description: "",
      is_available: true,
      is_vegetarian: false,
      is_spicy: false,
      preparation_time: 15,
    });
    setImage(null);
  };

  const renderMenuItem = ({ item }) => (
    <View style={[styles.itemCard, SHADOWS.light]}>
      <Image
        source={{ uri: item.image || "https://via.placeholder.com/150" }}
        style={styles.itemImage}
      />
      <View style={styles.itemContent}>
        <Text style={styles.itemName}>{item.name}</Text>
        <Text style={styles.itemCategory}>
          {item.category || item.category_name || "Uncategorized"}
        </Text>
        <Text style={styles.itemPrice}>₹{item.price}</Text>
        <View style={styles.badgeContainer}>
          {item.is_vegetarian && (
            <View style={[styles.badge, { backgroundColor: COLORS.success }]}>
              <Text style={styles.badgeText}>Veg</Text>
            </View>
          )}
          {item.is_spicy && (
            <View style={[styles.badge, { backgroundColor: COLORS.warning }]}>
              <Text style={styles.badgeText}>Spicy</Text>
            </View>
          )}
          <View
            style={[
              styles.badge,
              {
                backgroundColor: item.is_available
                  ? COLORS.success
                  : COLORS.error,
              },
            ]}
          >
            <Text style={styles.badgeText}>
              {item.is_available ? "Available" : "Unavailable"}
            </Text>
          </View>
        </View>
      </View>
      <View style={styles.itemActions}>
        <TouchableOpacity
          style={styles.actionButton}
          onPress={() => openEditModal(item)}
        >
          <Icon name="pencil" size={20} color={COLORS.primary} />
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.actionButton}
          onPress={() => handleDelete(item.id)}
        >
          <Icon name="delete" size={20} color={COLORS.error} />
        </TouchableOpacity>
      </View>
    </View>
  );

  if (loading && menuItems.length === 0) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={COLORS.primary} />
        <Text style={styles.loadingText}>Loading menu items...</Text>
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Icon name="arrow-left" size={24} color={COLORS.text} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Menu Management</Text>
        <TouchableOpacity
          onPress={() => {
            resetForm();
            setModalVisible(true);
          }}
        >
          <Icon name="plus" size={24} color={COLORS.primary} />
        </TouchableOpacity>
      </View>

      {/* Menu Items List */}
      <FlatList
        data={menuItems}
        renderItem={renderMenuItem}
        keyExtractor={(item) => item.id?.toString() || Math.random().toString()}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        refreshing={loading}
        onRefresh={loadMenuItems}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Icon name="food-off" size={64} color={COLORS.gray} />
            <Text style={styles.emptyText}>No menu items found</Text>
            <TouchableOpacity
              style={styles.addButton}
              onPress={() => {
                resetForm();
                setModalVisible(true);
              }}
            >
              <Text style={styles.addButtonText}>Add First Item</Text>
            </TouchableOpacity>
          </View>
        }
      />

      {/* Add/Edit Modal */}
      <Modal
        visible={modalVisible}
        animationType="slide"
        transparent={true}
        onRequestClose={() => {
          setModalVisible(false);
          resetForm();
        }}
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>
                {editingItem ? "Edit Item" : "Add New Item"}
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

            <ScrollView showsVerticalScrollIndicator={false}>
              {/* Image Picker */}
              <TouchableOpacity style={styles.imagePicker} onPress={pickImage}>
                {image ? (
                  <Image
                    source={{ uri: image.uri }}
                    style={styles.previewImage}
                  />
                ) : editingItem?.image ? (
                  <Image
                    source={{ uri: editingItem.image }}
                    style={styles.previewImage}
                  />
                ) : (
                  <View style={styles.imagePlaceholder}>
                    <Icon name="camera" size={40} color={COLORS.gray} />
                    <Text style={styles.imagePlaceholderText}>Add Image</Text>
                  </View>
                )}
              </TouchableOpacity>

              {/* Form Fields */}
              <View style={styles.inputGroup}>
                <Text style={styles.label}>Name *</Text>
                <TextInput
                  style={styles.input}
                  value={formData.name}
                  onChangeText={(text) =>
                    setFormData({ ...formData, name: text })
                  }
                  placeholder="Enter item name"
                  placeholderTextColor={COLORS.gray}
                />
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.label}>Category *</Text>
                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  style={styles.categoryScroll}
                >
                  {loadingCategories ? (
                    <ActivityIndicator size="small" color={COLORS.primary} />
                  ) : (
                    categories.map((cat) => (
                      <TouchableOpacity
                        key={cat.id}
                        style={[
                          styles.categoryButton,
                          formData.category_id === String(cat.id) &&
                            styles.categoryButtonActive,
                        ]}
                        onPress={() =>
                          setFormData({
                            ...formData,
                            category_id: String(cat.id),
                          })
                        }
                      >
                        <Text
                          style={[
                            styles.categoryButtonText,
                            formData.category_id === String(cat.id) &&
                              styles.categoryButtonTextActive,
                          ]}
                        >
                          {cat.name}
                        </Text>
                      </TouchableOpacity>
                    ))
                  )}
                </ScrollView>
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.label}>Price *</Text>
                <TextInput
                  style={styles.input}
                  value={formData.price}
                  onChangeText={(text) =>
                    setFormData({ ...formData, price: text })
                  }
                  placeholder="Enter price"
                  keyboardType="numeric"
                  placeholderTextColor={COLORS.gray}
                />
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.label}>Description</Text>
                <TextInput
                  style={[styles.input, styles.textArea]}
                  value={formData.description}
                  onChangeText={(text) =>
                    setFormData({ ...formData, description: text })
                  }
                  placeholder="Enter description"
                  multiline
                  numberOfLines={3}
                  placeholderTextColor={COLORS.gray}
                  textAlignVertical="top"
                />
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.label}>Preparation Time (minutes)</Text>
                <TextInput
                  style={styles.input}
                  value={String(formData.preparation_time)}
                  onChangeText={(text) =>
                    setFormData({
                      ...formData,
                      preparation_time: parseInt(text) || 15,
                    })
                  }
                  keyboardType="numeric"
                  placeholderTextColor={COLORS.gray}
                />
              </View>

              {/* Checkboxes */}
              <View style={styles.checkboxGroup}>
                <TouchableOpacity
                  style={styles.checkbox}
                  onPress={() =>
                    setFormData({
                      ...formData,
                      is_vegetarian: !formData.is_vegetarian,
                    })
                  }
                >
                  <View
                    style={[
                      styles.checkboxBox,
                      formData.is_vegetarian && styles.checkboxChecked,
                    ]}
                  >
                    {formData.is_vegetarian && (
                      <Icon name="check" size={16} color={COLORS.white} />
                    )}
                  </View>
                  <Text style={styles.checkboxLabel}>Vegetarian</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.checkbox}
                  onPress={() =>
                    setFormData({ ...formData, is_spicy: !formData.is_spicy })
                  }
                >
                  <View
                    style={[
                      styles.checkboxBox,
                      formData.is_spicy && styles.checkboxChecked,
                    ]}
                  >
                    {formData.is_spicy && (
                      <Icon name="check" size={16} color={COLORS.white} />
                    )}
                  </View>
                  <Text style={styles.checkboxLabel}>Spicy</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.checkbox}
                  onPress={() =>
                    setFormData({
                      ...formData,
                      is_available: !formData.is_available,
                    })
                  }
                >
                  <View
                    style={[
                      styles.checkboxBox,
                      formData.is_available && styles.checkboxChecked,
                    ]}
                  >
                    {formData.is_available && (
                      <Icon name="check" size={16} color={COLORS.white} />
                    )}
                  </View>
                  <Text style={styles.checkboxLabel}>Available</Text>
                </TouchableOpacity>
              </View>
            </ScrollView>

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
                loading={loading}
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
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  loadingText: {
    marginTop: SIZES.medium,
    fontSize: SIZES.font,
    color: COLORS.textLight,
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
  itemCard: {
    flexDirection: "row",
    backgroundColor: COLORS.white,
    padding: SIZES.medium,
    borderRadius: SIZES.base * 2,
    marginBottom: SIZES.medium,
  },
  itemImage: {
    width: 80,
    height: 80,
    borderRadius: SIZES.base * 2,
    marginRight: SIZES.medium,
  },
  itemContent: {
    flex: 1,
  },
  itemName: {
    fontSize: SIZES.medium,
    fontFamily: FONTS.bold,
    color: COLORS.text,
  },
  itemCategory: {
    fontSize: SIZES.small,
    color: COLORS.textLight,
  },
  itemPrice: {
    fontSize: SIZES.medium,
    fontFamily: FONTS.bold,
    color: COLORS.primary,
    marginTop: 4,
  },
  badgeContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 4,
    marginTop: 4,
  },
  badge: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  badgeText: {
    color: COLORS.white,
    fontSize: 8,
    fontFamily: FONTS.medium,
  },
  itemActions: {
    justifyContent: "space-around",
    paddingLeft: SIZES.small,
  },
  actionButton: {
    padding: SIZES.small,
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
    marginBottom: SIZES.large,
  },
  addButton: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: SIZES.large,
    paddingVertical: SIZES.medium,
    borderRadius: SIZES.base * 2,
  },
  addButtonText: {
    color: COLORS.white,
    fontSize: SIZES.font,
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
    maxHeight: "90%",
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
  imagePicker: {
    alignItems: "center",
    marginBottom: SIZES.medium,
  },
  previewImage: {
    width: 200,
    height: 200,
    borderRadius: SIZES.base * 2,
  },
  imagePlaceholder: {
    width: 200,
    height: 200,
    borderRadius: SIZES.base * 2,
    backgroundColor: COLORS.surface,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 1,
    borderColor: COLORS.gray + "20",
    borderStyle: "dashed",
  },
  imagePlaceholderText: {
    marginTop: SIZES.small,
    color: COLORS.gray,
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
  categoryScroll: {
    flexDirection: "row",
  },
  categoryButton: {
    paddingHorizontal: SIZES.medium,
    paddingVertical: SIZES.small,
    borderRadius: SIZES.base * 2,
    backgroundColor: COLORS.surface,
    marginRight: SIZES.small,
  },
  categoryButtonActive: {
    backgroundColor: COLORS.primary,
  },
  categoryButtonText: {
    fontSize: SIZES.small,
    color: COLORS.text,
  },
  categoryButtonTextActive: {
    color: COLORS.white,
  },
  checkboxGroup: {
    marginBottom: SIZES.medium,
  },
  checkbox: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: SIZES.small,
  },
  checkboxBox: {
    width: 24,
    height: 24,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: COLORS.primary,
    justifyContent: "center",
    alignItems: "center",
    marginRight: SIZES.small,
  },
  checkboxChecked: {
    backgroundColor: COLORS.primary,
  },
  checkboxLabel: {
    fontSize: SIZES.font,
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
