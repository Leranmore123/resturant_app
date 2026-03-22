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
import Button from "../../components/Button";

// Color options for categories
const COLOR_OPTIONS = [
  { name: "Red", value: "#FF6B6B" },
  { name: "Blue", value: "#4ECDC4" },
  { name: "Green", value: "#96CEB4" },
  { name: "Yellow", value: "#FFEAA7" },
  { name: "Purple", value: "#D4A5A5" },
  { name: "Orange", value: "#FF9F4A" },
  { name: "Pink", value: "#FFB7B2" },
  { name: "Teal", value: "#5C9E9E" },
];

// Icon options for categories
const ICON_OPTIONS = [
  { name: "Pizza", value: "pizza" },
  { name: "Burger", value: "hamburger" },
  { name: "Pasta", value: "noodles" },
  { name: "Salad", value: "food-apple" },
  { name: "Sushi", value: "fish" },
  { name: "Drinks", value: "cup" },
  { name: "Dessert", value: "cake" },
  { name: "Breakfast", value: "food" },
  { name: "Lunch", value: "food-turkey" },
  { name: "Dinner", value: "food-steak" },
];

export default function CategoriesManager() {
  const router = useRouter();
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalVisible, setModalVisible] = useState(false);
  const [editingCategory, setEditingCategory] = useState(null);
  const [formData, setFormData] = useState({
    name: "",
    icon: "food",
    color: "#FF6B6B",
    description: "",
  });

  useEffect(() => {
    loadCategories();
  }, []);

  const loadCategories = async () => {
    setLoading(true);
    try {
      const data = await adminAPI.getCategories();
      console.log("Categories loaded:", data);
      setCategories(data);
    } catch (error) {
      console.error("Error loading categories:", error);
      Alert.alert("Error", "Failed to load categories");
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    if (!formData.name.trim()) {
      Alert.alert("Error", "Please enter category name");
      return;
    }

    try {
      setLoading(true);
      let response;

      if (editingCategory) {
        // Update existing category
        response = await adminAPI.updateCategory(editingCategory.id, {
          name: formData.name,
          icon: formData.icon,
          color: formData.color,
          description: formData.description,
        });
        Alert.alert("Success", "Category updated successfully");
      } else {
        // Create new category
        response = await adminAPI.createCategory({
          name: formData.name,
          icon: formData.icon,
          color: formData.color,
          description: formData.description,
        });
        Alert.alert("Success", "Category created successfully");
      }

      console.log("Save response:", response);

      setModalVisible(false);
      resetForm();
      loadCategories();
    } catch (error) {
      console.error("Save error:", error);
      Alert.alert("Error", error.error || error.message || "Operation failed");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = (category) => {
    // Check if category has items
    if (category.items_count > 0) {
      Alert.alert(
        "Cannot Delete",
        `This category has ${category.items_count} items. Please delete or move items first.`,
        [{ text: "OK" }],
      );
      return;
    }

    Alert.alert(
      "Confirm Delete",
      `Are you sure you want to delete category "${category.name}"?`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: async () => {
            try {
              setLoading(true);
              await adminAPI.deleteCategory(category.id);
              Alert.alert("Success", "Category deleted successfully");
              loadCategories();
            } catch (error) {
              console.error("Delete error:", error);
              Alert.alert("Error", "Failed to delete category");
            } finally {
              setLoading(false);
            }
          },
        },
      ],
    );
  };

  const openEditModal = (category) => {
    setEditingCategory(category);
    setFormData({
      name: category.name || "",
      icon: category.icon || "food",
      color: category.color || "#FF6B6B",
      description: category.description || "",
    });
    setModalVisible(true);
  };

  const resetForm = () => {
    setEditingCategory(null);
    setFormData({
      name: "",
      icon: "food",
      color: "#FF6B6B",
      description: "",
    });
  };

  const renderCategoryItem = ({ item }) => (
    <View style={[styles.categoryCard, SHADOWS.light]}>
      <View
        style={[styles.categoryIcon, { backgroundColor: item.color + "20" }]}
      >
        <Icon name={item.icon} size={32} color={item.color} />
      </View>
      <View style={styles.categoryContent}>
        <Text style={styles.categoryName}>{item.name}</Text>
        <Text style={styles.categoryDescription} numberOfLines={1}>
          {item.description || "No description"}
        </Text>
        <View style={styles.categoryStats}>
          <Text style={styles.categoryStatsText}>
            {item.items_count || 0} items
          </Text>
        </View>
      </View>
      <View style={styles.categoryActions}>
        <TouchableOpacity
          style={styles.actionButton}
          onPress={() => openEditModal(item)}
        >
          <Icon name="pencil" size={20} color={COLORS.primary} />
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.actionButton}
          onPress={() => handleDelete(item)}
        >
          <Icon name="delete" size={20} color={COLORS.error} />
        </TouchableOpacity>
      </View>
    </View>
  );

  if (loading && categories.length === 0) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={COLORS.primary} />
        <Text style={styles.loadingText}>Loading categories...</Text>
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
        <Text style={styles.headerTitle}>Categories</Text>
        <TouchableOpacity
          onPress={() => {
            resetForm();
            setModalVisible(true);
          }}
        >
          <Icon name="plus" size={24} color={COLORS.primary} />
        </TouchableOpacity>
      </View>

      {/* Categories List */}
      <FlatList
        data={categories}
        renderItem={renderCategoryItem}
        keyExtractor={(item) => item.id?.toString() || Math.random().toString()}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        refreshing={loading}
        onRefresh={loadCategories}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Icon name="shape" size={64} color={COLORS.gray} />
            <Text style={styles.emptyText}>No categories found</Text>
            <TouchableOpacity
              style={styles.addButton}
              onPress={() => {
                resetForm();
                setModalVisible(true);
              }}
            >
              <Text style={styles.addButtonText}>Add First Category</Text>
            </TouchableOpacity>
          </View>
        }
      />

      {/* Add/Edit Category Modal */}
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
                {editingCategory ? "Edit Category" : "Add New Category"}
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
              {/* Preview */}
              <View style={styles.previewContainer}>
                <View
                  style={[
                    styles.previewIcon,
                    { backgroundColor: formData.color + "20" },
                  ]}
                >
                  <Icon name={formData.icon} size={48} color={formData.color} />
                </View>
                <Text style={styles.previewName}>
                  {formData.name || "Category Name"}
                </Text>
              </View>

              {/* Name Input */}
              <View style={styles.inputGroup}>
                <Text style={styles.label}>Category Name *</Text>
                <TextInput
                  style={styles.input}
                  value={formData.name}
                  onChangeText={(text) =>
                    setFormData({ ...formData, name: text })
                  }
                  placeholder="Enter category name"
                  placeholderTextColor={COLORS.gray}
                />
              </View>

              {/* Description Input */}
              <View style={styles.inputGroup}>
                <Text style={styles.label}>Description</Text>
                <TextInput
                  style={[styles.input, styles.textArea]}
                  value={formData.description}
                  onChangeText={(text) =>
                    setFormData({ ...formData, description: text })
                  }
                  placeholder="Enter description (optional)"
                  multiline
                  numberOfLines={3}
                  placeholderTextColor={COLORS.gray}
                  textAlignVertical="top"
                />
              </View>

              {/* Icon Selection */}
              <View style={styles.inputGroup}>
                <Text style={styles.label}>Icon</Text>
                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  style={styles.optionsScroll}
                >
                  {ICON_OPTIONS.map((icon) => (
                    <TouchableOpacity
                      key={icon.value}
                      style={[
                        styles.iconOption,
                        formData.icon === icon.value && styles.iconOptionActive,
                      ]}
                      onPress={() =>
                        setFormData({ ...formData, icon: icon.value })
                      }
                    >
                      <Icon
                        name={icon.value}
                        size={28}
                        color={
                          formData.icon === icon.value
                            ? COLORS.white
                            : COLORS.text
                        }
                      />
                      <Text
                        style={[
                          styles.iconOptionText,
                          formData.icon === icon.value &&
                            styles.iconOptionTextActive,
                        ]}
                      >
                        {icon.name}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </ScrollView>
              </View>

              {/* Color Selection */}
              <View style={styles.inputGroup}>
                <Text style={styles.label}>Color</Text>
                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  style={styles.optionsScroll}
                >
                  {COLOR_OPTIONS.map((color) => (
                    <TouchableOpacity
                      key={color.value}
                      style={[
                        styles.colorOption,
                        { backgroundColor: color.value },
                        formData.color === color.value &&
                          styles.colorOptionActive,
                      ]}
                      onPress={() =>
                        setFormData({ ...formData, color: color.value })
                      }
                    >
                      {formData.color === color.value && (
                        <Icon name="check" size={20} color={COLORS.white} />
                      )}
                    </TouchableOpacity>
                  ))}
                </ScrollView>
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
  categoryCard: {
    flexDirection: "row",
    backgroundColor: COLORS.white,
    padding: SIZES.medium,
    borderRadius: SIZES.base * 2,
    marginBottom: SIZES.medium,
    alignItems: "center",
  },
  categoryIcon: {
    width: 60,
    height: 60,
    borderRadius: 30,
    justifyContent: "center",
    alignItems: "center",
    marginRight: SIZES.medium,
  },
  categoryContent: {
    flex: 1,
  },
  categoryName: {
    fontSize: SIZES.medium,
    fontFamily: FONTS.bold,
    color: COLORS.text,
  },
  categoryDescription: {
    fontSize: SIZES.small,
    color: COLORS.textLight,
    marginTop: 2,
  },
  categoryStats: {
    marginTop: 4,
  },
  categoryStatsText: {
    fontSize: 10,
    color: COLORS.primary,
    fontFamily: FONTS.medium,
  },
  categoryActions: {
    flexDirection: "row",
    gap: SIZES.small,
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
  previewContainer: {
    alignItems: "center",
    marginBottom: SIZES.medium,
    paddingVertical: SIZES.medium,
    backgroundColor: COLORS.surface,
    borderRadius: SIZES.base * 2,
  },
  previewIcon: {
    width: 80,
    height: 80,
    borderRadius: 40,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: SIZES.small,
  },
  previewName: {
    fontSize: SIZES.medium,
    fontFamily: FONTS.bold,
    color: COLORS.text,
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
    height: 80,
    textAlignVertical: "top",
  },
  optionsScroll: {
    flexDirection: "row",
  },
  iconOption: {
    alignItems: "center",
    padding: SIZES.medium,
    marginRight: SIZES.small,
    borderRadius: SIZES.base * 2,
    backgroundColor: COLORS.surface,
    minWidth: 70,
  },
  iconOptionActive: {
    backgroundColor: COLORS.primary,
  },
  iconOptionText: {
    fontSize: 10,
    marginTop: 4,
    color: COLORS.text,
  },
  iconOptionTextActive: {
    color: COLORS.white,
  },
  colorOption: {
    width: 44,
    height: 44,
    borderRadius: 22,
    marginRight: SIZES.small,
    justifyContent: "center",
    alignItems: "center",
  },
  colorOptionActive: {
    borderWidth: 3,
    borderColor: COLORS.white,
    shadowColor: COLORS.black,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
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
