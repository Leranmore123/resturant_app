import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  TextInput,
  Modal,
  ScrollView,
  ActivityIndicator,
  Alert,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Icon from "react-native-vector-icons/MaterialCommunityIcons";
import { COLORS, SIZES, FONTS, SHADOWS } from "../../constants/theme";
import { useRouter } from "expo-router";
import FoodCard from "../../components/FoodCard";
import Button from "../../components/Button";
import { menuAPI } from "../../api/menu";
import { useCart } from "../../context/CartProvider";

const MenuScreen = () => {
  const router = useRouter();
  const { addToCart } = useCart();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [showFilters, setShowFilters] = useState(false);
  const [menuItems, setMenuItems] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [filters, setFilters] = useState({
    vegetarian: false,
    spicy: false,
    sortBy: "popular",
  });

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    loadMenuItems();
  }, [selectedCategory, filters, searchQuery]);

  const loadData = async () => {
    try {
      const cats = await menuAPI.getCategories();
      console.log("📋 Categories loaded:", cats);
      setCategories([{ id: "all", name: "All", icon: "food" }, ...cats]);
    } catch (error) {
      console.error("Error loading categories:", error);
    }
  };

  const loadMenuItems = async () => {
    setLoading(true);
    try {
      const params = {};

      // Search
      if (searchQuery && searchQuery.trim() !== "") {
        params.search = searchQuery;
      }

      // Category - CRITICAL
      if (selectedCategory !== "all") {
        params.category = selectedCategory;
        console.log("🏷️ Category filter:", selectedCategory);
      } else {
        console.log("🏷️ No category filter (All)");
      }

      // Filters
      if (filters.vegetarian) params.vegetarian = "true";
      if (filters.spicy) params.spicy = "true";

      // Sort
      params.sort_by = filters.sortBy;

      console.log("📡 FINAL PARAMS:", JSON.stringify(params, null, 2));

      const items = await menuAPI.getMenuItems(params);
      console.log("✅ Items received:", items.length);

      // Log each item
      items.forEach((item, idx) => {
        console.log(`  ${idx + 1}. ${item.name} - ${item.category_name}`);
      });

      setMenuItems(items);
    } catch (error) {
      console.error("❌ Error loading menu:", error);
      setMenuItems([]);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    loadMenuItems();
  };

  const handleAddToCart = (item) => {
    addToCart(item, 1);
    console.log("🛒 Added to cart:", item.name);
  };

  const renderCategoryItem = ({ item }) => {
    const isActive = selectedCategory === item.id;
    return (
      <TouchableOpacity
        style={[styles.categoryButton, isActive && styles.categoryButtonActive]}
        onPress={() => {
          console.log("🎯 CATEGORY SELECTED:", item.name, "ID:", item.id);
          setSelectedCategory(item.id);
        }}
      >
        <Icon
          name={item.icon || "food"}
          size={20}
          color={isActive ? COLORS.white : COLORS.primary}
        />
        <Text
          style={[
            styles.categoryButtonText,
            isActive && styles.categoryButtonTextActive,
          ]}
        >
          {item.name}
        </Text>
      </TouchableOpacity>
    );
  };

  const FilterModal = () => (
    <Modal visible={showFilters} animationType="slide" transparent={true}>
      <View style={styles.modalContainer}>
        <View style={styles.modalContent}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Filter & Sort</Text>
            <TouchableOpacity onPress={() => setShowFilters(false)}>
              <Icon name="close" size={24} color={COLORS.text} />
            </TouchableOpacity>
          </View>

          <ScrollView showsVerticalScrollIndicator={false}>
            <View style={styles.filterSection}>
              <Text style={styles.filterSectionTitle}>Sort By</Text>
              {[
                { id: "popular", label: "Most Popular" },
                { id: "rating", label: "Highest Rated" },
                { id: "price_low", label: "Price: Low to High" },
                { id: "price_high", label: "Price: High to Low" },
              ].map((sort) => (
                <TouchableOpacity
                  key={sort.id}
                  style={styles.filterOption}
                  onPress={() => setFilters({ ...filters, sortBy: sort.id })}
                >
                  <View style={styles.radioButton}>
                    {filters.sortBy === sort.id && (
                      <View style={styles.radioButtonSelected} />
                    )}
                  </View>
                  <Text style={styles.filterOptionText}>{sort.label}</Text>
                </TouchableOpacity>
              ))}
            </View>

            <View style={styles.filterSection}>
              <Text style={styles.filterSectionTitle}>Dietary Preferences</Text>
              <TouchableOpacity
                style={styles.filterOption}
                onPress={() =>
                  setFilters({ ...filters, vegetarian: !filters.vegetarian })
                }
              >
                <View
                  style={[
                    styles.checkbox,
                    filters.vegetarian && styles.checkboxChecked,
                  ]}
                >
                  {filters.vegetarian && (
                    <Icon name="check" size={16} color={COLORS.white} />
                  )}
                </View>
                <Text style={styles.filterOptionText}>Vegetarian Only</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.filterOption}
                onPress={() =>
                  setFilters({ ...filters, spicy: !filters.spicy })
                }
              >
                <View
                  style={[
                    styles.checkbox,
                    filters.spicy && styles.checkboxChecked,
                  ]}
                >
                  {filters.spicy && (
                    <Icon name="check" size={16} color={COLORS.white} />
                  )}
                </View>
                <Text style={styles.filterOptionText}>Spicy</Text>
              </TouchableOpacity>
            </View>
          </ScrollView>

          <View style={styles.modalFooter}>
            <Button
              title="Reset"
              variant="outline"
              onPress={() =>
                setFilters({
                  vegetarian: false,
                  spicy: false,
                  sortBy: "popular",
                })
              }
              style={styles.modalButton}
            />
            <Button
              title="Apply"
              onPress={() => setShowFilters(false)}
              style={styles.modalButton}
            />
          </View>
        </View>
      </View>
    </Modal>
  );

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Icon name="arrow-left" size={24} color={COLORS.text} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Menu</Text>
        <TouchableOpacity onPress={() => setShowFilters(true)}>
          <Icon name="tune" size={24} color={COLORS.text} />
        </TouchableOpacity>
      </View>

      {/* Search Bar */}
      <View style={styles.searchContainer}>
        <Icon name="magnify" size={20} color={COLORS.gray} />
        <TextInput
          style={styles.searchInput}
          placeholder="Search menu..."
          value={searchQuery}
          onChangeText={setSearchQuery}
          placeholderTextColor={COLORS.gray}
        />
        {searchQuery !== "" && (
          <TouchableOpacity onPress={() => setSearchQuery("")}>
            <Icon name="close" size={20} color={COLORS.gray} />
          </TouchableOpacity>
        )}
      </View>

      {/* Categories */}
      <View style={styles.categoriesContainer}>
        <FlatList
          data={categories}
          renderItem={renderCategoryItem}
          keyExtractor={(item) => item.id.toString()}
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.categoriesList}
        />
      </View>

      {/* Results Count */}
      <View style={styles.resultsContainer}>
        <Text style={styles.resultsText}>{menuItems.length} items found</Text>
      </View>

      {/* Menu Items */}
      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={COLORS.primary} />
          <Text style={styles.loadingText}>Loading delicious food...</Text>
        </View>
      ) : (
        <FlatList
          data={menuItems}
          renderItem={({ item }) => (
            <FoodCard
              item={item}
              onPress={() => router.push(`/menu/${item.id}`)}
              onAddToCart={() => handleAddToCart(item)}
            />
          )}
          keyExtractor={(item) => item.id.toString()}
          numColumns={2}
          columnWrapperStyle={styles.columnWrapper}
          contentContainerStyle={styles.menuList}
          showsVerticalScrollIndicator={false}
          refreshing={refreshing}
          onRefresh={onRefresh}
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <Icon name="food-off" size={64} color={COLORS.gray} />
              <Text style={styles.emptyText}>No items found</Text>
              <Text style={styles.emptySubText}>
                {selectedCategory !== "all"
                  ? `No items in ${categories.find((c) => c.id === selectedCategory)?.name || selectedCategory} category`
                  : "Try adjusting your filters"}
              </Text>
            </View>
          }
        />
      )}

      <FilterModal />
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
  },
  headerTitle: {
    fontSize: SIZES.large,
    fontFamily: FONTS.bold,
    color: COLORS.text,
  },
  searchContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: COLORS.surface,
    marginHorizontal: SIZES.medium,
    marginVertical: SIZES.small,
    paddingHorizontal: SIZES.medium,
    borderRadius: SIZES.base * 2,
    height: 45,
  },
  searchInput: {
    flex: 1,
    marginLeft: SIZES.small,
    fontSize: SIZES.font,
    color: COLORS.text,
  },
  categoriesContainer: {
    backgroundColor: COLORS.white,
    paddingVertical: SIZES.small,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.gray + "20",
  },
  categoriesList: {
    paddingHorizontal: SIZES.medium,
    gap: SIZES.small,
  },
  categoryButton: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: SIZES.medium,
    paddingVertical: SIZES.small,
    borderRadius: SIZES.base * 2,
    backgroundColor: COLORS.surface,
    marginRight: SIZES.small,
    gap: 6,
  },
  categoryButtonActive: {
    backgroundColor: COLORS.primary,
  },
  categoryButtonText: {
    fontSize: SIZES.small,
    color: COLORS.text,
    fontFamily: FONTS.medium,
  },
  categoryButtonTextActive: {
    color: COLORS.white,
  },
  resultsContainer: {
    paddingHorizontal: SIZES.medium,
    paddingVertical: SIZES.small,
  },
  resultsText: {
    fontSize: SIZES.small,
    color: COLORS.textLight,
    fontFamily: FONTS.medium,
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
  menuList: {
    padding: SIZES.small,
  },
  columnWrapper: {
    justifyContent: "space-between",
    paddingHorizontal: SIZES.small,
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
  emptySubText: {
    fontSize: SIZES.small,
    color: COLORS.textLight,
    marginTop: SIZES.small,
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
    maxHeight: "80%",
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingBottom: SIZES.medium,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.gray + "20",
  },
  modalTitle: {
    fontSize: SIZES.large,
    fontFamily: FONTS.bold,
    color: COLORS.text,
  },
  filterSection: {
    paddingVertical: SIZES.medium,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.gray + "20",
  },
  filterSectionTitle: {
    fontSize: SIZES.medium,
    fontFamily: FONTS.bold,
    color: COLORS.text,
    marginBottom: SIZES.small,
  },
  filterOption: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: SIZES.small,
  },
  radioButton: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: COLORS.primary,
    justifyContent: "center",
    alignItems: "center",
    marginRight: SIZES.small,
  },
  radioButtonSelected: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: COLORS.primary,
  },
  checkbox: {
    width: 20,
    height: 20,
    borderRadius: 4,
    borderWidth: 2,
    borderColor: COLORS.primary,
    justifyContent: "center",
    alignItems: "center",
    marginRight: SIZES.small,
  },
  checkboxChecked: {
    backgroundColor: COLORS.primary,
  },
  filterOptionText: {
    fontSize: SIZES.font,
    color: COLORS.text,
  },
  modalFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingTop: SIZES.medium,
    gap: SIZES.small,
  },
  modalButton: {
    flex: 1,
  },
});

export default MenuScreen;
