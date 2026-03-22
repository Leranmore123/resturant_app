import React, { useState, useEffect, useCallback } from "react";
import { useFocusEffect } from "@react-navigation/native";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  FlatList,
  Alert,
  ActivityIndicator,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Icon from "react-native-vector-icons/MaterialCommunityIcons";
import { COLORS, SIZES, FONTS, SHADOWS } from "../../constants/theme";
import { useRouter, useLocalSearchParams } from "expo-router";
import { menuAPI } from "../../api/menu";
import { tablesAPI } from "../../api/tables";
import Button from "../../components/Button";

export default function TableMenuScreen() {
  const router = useRouter();
  const { tableId, tableNumber, tableStatus } = useLocalSearchParams();
  const [categories, setCategories] = useState([]);
  const [menuItems, setMenuItems] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [cart, setCart] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [placingOrder, setPlacingOrder] = useState(false);
  const [showCart, setShowCart] = useState(false);

  // 🔥 IMPORTANT: Load data when screen comes into focus
  useFocusEffect(
    useCallback(() => {
      console.log("🔄 TableMenuScreen focused - reloading data");
      loadData();
      return () => {};
    }, [])
  );

  const loadData = async () => {
    setLoading(true);
    try {
      // Load categories with cache busting
      console.log("📋 Loading categories...");
      const cats = await menuAPI.getCategories();
      console.log("✅ Categories loaded:", cats.length, cats.map(c => ({ id: c.id, name: c.name })));
      setCategories([{ id: "all", name: "All" }, ...cats]);
      
      // Load menu items
      console.log("🍔 Loading menu items...");
      const items = await menuAPI.getMenuItems({ sort_by: "popular" });
      console.log("✅ Menu items loaded:", items.length);
      console.log("   Items:", items.map(i => ({ name: i.name, category: i.category_name })));
      
      setMenuItems(items);
    } catch (error) {
      console.error("❌ Error loading menu:", error);
      Alert.alert("Error", "Failed to load menu");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    console.log("🔄 Pull to refresh triggered");
    setRefreshing(true);
    loadData();
  };

  const addToCart = (item) => {
    setCart((prevCart) => {
      const existing = prevCart.find((i) => i.id === item.id);
      if (existing) {
        return prevCart.map((i) =>
          i.id === item.id ? { ...i, quantity: i.quantity + 1 } : i,
        );
      }
      return [...prevCart, { ...item, quantity: 1 }];
    });
  };

  const updateQuantity = (itemId, change) => {
    setCart((prev) =>
      prev
        .map((item) => {
          if (item.id === itemId) {
            const newQty = item.quantity + change;
            return newQty > 0 ? { ...item, quantity: newQty } : null;
          }
          return item;
        })
        .filter(Boolean),
    );
  };

  const removeItem = (itemId) => {
    setCart((prev) => prev.filter((item) => item.id !== itemId));
  };

  const getCartTotal = () => {
    return cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  };

  const getTax = () => getCartTotal() * 0.1;
  const getGrandTotal = () => getCartTotal() + getTax();

  const handlePlaceOrder = async () => {
    if (cart.length === 0) {
      Alert.alert("Cart Empty", "Please add items to cart");
      return;
    }

    const orderData = {
      customer_name: "Guest",
      customer_count: 1,
      items: cart.map((item) => ({
        menu_item_id: item.id,
        quantity: item.quantity,
        special_requests: "",
      })),
    };

    console.log("Order data:", JSON.stringify(orderData, null, 2));

    Alert.alert(
      "Confirm Order",
      `Send order to kitchen for Table ${tableNumber}?\n\nItems: ${cart.length}\nTotal: ₹${getGrandTotal().toFixed(2)}`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Place Order",
          onPress: async () => {
            try {
              setPlacingOrder(true);
              const response = await tablesAPI.createTableOrder(
                tableId,
                orderData,
              );
              console.log("Order response:", response);

              if (response.success) {
                Alert.alert("Success", "Order sent to kitchen");
                setCart([]);
                setShowCart(false);
                router.push({
                  pathname: "/waiter/table-order",
                  params: { tableId, tableNumber },
                });
              } else {
                if (response.error && response.error.includes("active order")) {
                  Alert.alert(
                    "Active Order Found",
                    "This table already has an active order. Please check the current order.",
                    [
                      {
                        text: "View Current Order",
                        onPress: () => {
                          router.push({
                            pathname: "/waiter/table-order",
                            params: { tableId, tableNumber },
                          });
                        },
                      },
                      { text: "OK", style: "cancel" },
                    ],
                  );
                } else {
                  Alert.alert(
                    "Error",
                    response.error || "Failed to place order",
                  );
                }
              }
            } catch (error) {
              console.error("Order error:", error);
              Alert.alert("Error", error.message || "Failed to place order");
            } finally {
              setPlacingOrder(false);
            }
          },
        },
      ],
    );
  };

  const handleViewCart = () => {
    setShowCart(!showCart);
  };

  const handleGenerateBill = () => {
    if (cart.length === 0) {
      Alert.alert("Cart Empty", "Please add items to cart");
      return;
    }

    router.push({
      pathname: "/waiter/payment",
      params: {
        tableId,
        tableNumber,
        cart: JSON.stringify(cart),
        subtotal: getCartTotal().toFixed(2),
        tax: getTax().toFixed(2),
        total: getGrandTotal().toFixed(2),
      },
    });
  };

  // Filter items based on selected category
  const filteredItems =
    selectedCategory === "all"
      ? menuItems
      : menuItems.filter((item) => {
          // Find selected category name
          const selectedCat = categories.find((c) => c.id === selectedCategory);
          const selectedCatName = selectedCat?.name?.toLowerCase();
          const itemCategoryName = item.category_name?.toLowerCase();
          
          return itemCategoryName === selectedCatName;
        });

  console.log(
    "Filtered items:",
    filteredItems.length,
    "for category:",
    selectedCategory,
  );

  const renderMenuItem = ({ item }) => (
    <TouchableOpacity
      style={[styles.menuItem, SHADOWS.light]}
      onPress={() => addToCart(item)}
    >
      <Image
        source={{ uri: item.image || "https://via.placeholder.com/150" }}
        style={styles.itemImage}
      />
      <View style={styles.itemContent}>
        <Text style={styles.itemName}>{item.name}</Text>
        <Text style={styles.itemDescription} numberOfLines={2}>
          {item.description || "No description"}
        </Text>
        <View style={styles.itemFooter}>
          <Text style={styles.itemPrice}>₹{item.price}</Text>
          <View style={styles.badges}>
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
          </View>
        </View>
      </View>
      <View style={styles.addButton}>
        <Icon name="plus-circle" size={32} color={COLORS.primary} />
      </View>
    </TouchableOpacity>
  );

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={COLORS.primary} />
        <Text style={styles.loadingText}>Loading menu...</Text>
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
        <Text style={styles.headerTitle}>Table {tableNumber}</Text>
        <TouchableOpacity onPress={handleViewCart}>
          <View style={styles.cartIcon}>
            <Icon name="cart" size={24} color={COLORS.primary} />
            {cart.length > 0 && (
              <View style={styles.cartBadge}>
                <Text style={styles.cartBadgeText}>{cart.length}</Text>
              </View>
            )}
          </View>
        </TouchableOpacity>
      </View>

      {/* Table Status */}
      <View style={styles.statusContainer}>
        <Text style={styles.statusLabel}>Status:</Text>
        <View
          style={[
            styles.statusBadge,
            {
              backgroundColor:
                tableStatus === "available"
                  ? COLORS.success + "20"
                  : tableStatus === "occupied"
                    ? COLORS.warning + "20"
                    : COLORS.info + "20",
            },
          ]}
        >
          <Text
            style={[
              styles.statusText,
              {
                color:
                  tableStatus === "available"
                    ? COLORS.success
                    : tableStatus === "occupied"
                      ? COLORS.warning
                      : COLORS.info,
              },
            ]}
          >
            {tableStatus?.toUpperCase()}
          </Text>
        </View>
      </View>

      {/* Main Content - Two Columns */}
      <View style={styles.mainContent}>
        {/* Categories - Left Side (25%) */}
        <View style={styles.categoriesContainer}>
          <Text style={styles.categoriesTitle}>Categories</Text>
          <ScrollView showsVerticalScrollIndicator={false}>
            {categories.map((cat) => (
              <TouchableOpacity
                key={cat.id}
                style={[
                  styles.categoryItem,
                  selectedCategory === cat.id && styles.categoryItemActive,
                ]}
                onPress={() => {
                  console.log("Category selected:", cat.name, "ID:", cat.id);
                  setSelectedCategory(cat.id);
                }}
              >
                <Text
                  style={[
                    styles.categoryItemText,
                    selectedCategory === cat.id &&
                      styles.categoryItemTextActive,
                  ]}
                >
                  {cat.name}
                </Text>
                {selectedCategory === cat.id && (
                  <Icon name="check" size={16} color={COLORS.white} />
                )}
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        {/* Menu Items - Right Side (75%) */}
        <View style={styles.menuContainer}>
          <FlatList
            data={filteredItems}
            renderItem={renderMenuItem}
            keyExtractor={(item) =>
              item.id?.toString() || Math.random().toString()
            }
            contentContainerStyle={styles.menuList}
            showsVerticalScrollIndicator={false}
            refreshing={refreshing}
            onRefresh={onRefresh}
            ListEmptyComponent={
              <View style={styles.emptyContainer}>
                <Icon name="food-off" size={64} color={COLORS.gray} />
                <Text style={styles.emptyText}>No items in this category</Text>
              </View>
            }
          />
        </View>
      </View>

      {/* Cart Modal */}
      {showCart && cart.length > 0 && (
        <View style={[styles.cartModal, SHADOWS.medium]}>
          <View style={styles.cartHeader}>
            <Text style={styles.cartTitle}>
              Current Order - Table {tableNumber}
            </Text>
            <TouchableOpacity onPress={() => setShowCart(false)}>
              <Icon name="close" size={24} color={COLORS.text} />
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.cartItems}>
            {cart.map((item) => (
              <View key={item.id} style={styles.cartItem}>
                <View style={styles.cartItemInfo}>
                  <Text style={styles.cartItemName}>{item.name}</Text>
                  <Text style={styles.cartItemPrice}>
                    ₹{item.price} x {item.quantity}
                  </Text>
                </View>
                <View style={styles.cartItemActions}>
                  <TouchableOpacity onPress={() => updateQuantity(item.id, -1)}>
                    <Icon
                      name="minus-circle"
                      size={24}
                      color={COLORS.primary}
                    />
                  </TouchableOpacity>
                  <Text style={styles.cartQuantity}>{item.quantity}</Text>
                  <TouchableOpacity onPress={() => updateQuantity(item.id, 1)}>
                    <Icon name="plus-circle" size={24} color={COLORS.primary} />
                  </TouchableOpacity>
                  <TouchableOpacity onPress={() => removeItem(item.id)}>
                    <Icon name="delete" size={24} color={COLORS.error} />
                  </TouchableOpacity>
                </View>
              </View>
            ))}
          </ScrollView>

          <View style={styles.cartFooter}>
            <View style={styles.totalRow}>
              <Text style={styles.totalLabel}>Subtotal:</Text>
              <Text style={styles.totalValue}>
                ₹{getCartTotal().toFixed(2)}
              </Text>
            </View>
            <View style={styles.totalRow}>
              <Text style={styles.totalLabel}>GST (10%):</Text>
              <Text style={styles.totalValue}>₹{getTax().toFixed(2)}</Text>
            </View>
            <View style={[styles.totalRow, styles.grandTotalRow]}>
              <Text style={styles.grandTotalLabel}>Total:</Text>
              <Text style={styles.grandTotalValue}>
                ₹{getGrandTotal().toFixed(2)}
              </Text>
            </View>

            <View style={styles.cartButtons}>
              <Button
                title="Place Order"
                onPress={handlePlaceOrder}
                loading={placingOrder}
                style={styles.orderButton}
              />
              <Button
                title="Generate Bill"
                onPress={handleGenerateBill}
                variant="secondary"
                style={styles.billButton}
              />
            </View>
          </View>
        </View>
      )}

      {/* FAB for Cart */}
      {!showCart && cart.length > 0 && (
        <TouchableOpacity
          style={[styles.fab, SHADOWS.medium]}
          onPress={handleViewCart}
        >
          <Icon name="cart" size={24} color={COLORS.white} />
          <View style={styles.fabBadge}>
            <Text style={styles.fabBadgeText}>{cart.length}</Text>
          </View>
        </TouchableOpacity>
      )}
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
  cartIcon: {
    position: "relative",
  },
  cartBadge: {
    position: "absolute",
    top: -5,
    right: -5,
    backgroundColor: COLORS.error,
    width: 18,
    height: 18,
    borderRadius: 9,
    justifyContent: "center",
    alignItems: "center",
  },
  cartBadgeText: {
    color: COLORS.white,
    fontSize: 10,
    fontFamily: FONTS.bold,
  },
  statusContainer: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: SIZES.medium,
    paddingVertical: SIZES.small,
    gap: SIZES.small,
  },
  statusLabel: {
    fontSize: SIZES.font,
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
  mainContent: {
    flex: 1,
    flexDirection: "row",
  },
  categoriesContainer: {
    flex: 0.25,
    backgroundColor: COLORS.surface,
    padding: SIZES.small,
    borderRightWidth: 1,
    borderRightColor: COLORS.gray + "20",
  },
  categoriesTitle: {
    fontSize: SIZES.medium,
    fontFamily: FONTS.bold,
    color: COLORS.text,
    marginBottom: SIZES.medium,
    textAlign: "center",
  },
  categoryItem: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: SIZES.medium,
    paddingHorizontal: SIZES.small,
    borderRadius: SIZES.base,
    marginBottom: 2,
  },
  categoryItemActive: {
    backgroundColor: COLORS.primary,
  },
  categoryItemText: {
    fontSize: SIZES.font,
    color: COLORS.text,
  },
  categoryItemTextActive: {
    color: COLORS.white,
    fontFamily: FONTS.bold,
  },
  menuContainer: {
    flex: 0.75,
    padding: SIZES.small,
  },
  menuList: {
    paddingBottom: SIZES.medium,
  },
  menuItem: {
    flexDirection: "row",
    backgroundColor: COLORS.white,
    borderRadius: SIZES.base * 2,
    padding: SIZES.medium,
    marginBottom: SIZES.small,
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
  itemDescription: {
    fontSize: SIZES.small,
    color: COLORS.textLight,
    marginVertical: 2,
  },
  itemFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 4,
  },
  itemPrice: {
    fontSize: SIZES.medium,
    fontFamily: FONTS.bold,
    color: COLORS.primary,
  },
  badges: {
    flexDirection: "row",
    gap: 4,
  },
  badge: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  badgeText: {
    color: COLORS.white,
    fontSize: 8,
  },
  addButton: {
    justifyContent: "center",
    paddingLeft: SIZES.small,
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
  cartModal: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: COLORS.white,
    borderTopLeftRadius: SIZES.base * 3,
    borderTopRightRadius: SIZES.base * 3,
    padding: SIZES.medium,
    maxHeight: "70%",
  },
  cartHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: SIZES.medium,
  },
  cartTitle: {
    fontSize: SIZES.large,
    fontFamily: FONTS.bold,
    color: COLORS.text,
  },
  cartItems: {
    maxHeight: 300,
  },
  cartItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: SIZES.small,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.gray + "20",
  },
  cartItemInfo: {
    flex: 1,
  },
  cartItemName: {
    fontSize: SIZES.font,
    color: COLORS.text,
  },
  cartItemPrice: {
    fontSize: SIZES.small,
    color: COLORS.textLight,
  },
  cartItemActions: {
    flexDirection: "row",
    alignItems: "center",
    gap: SIZES.small,
  },
  cartQuantity: {
    fontSize: SIZES.medium,
    fontFamily: FONTS.medium,
    color: COLORS.text,
    minWidth: 30,
    textAlign: "center",
  },
  cartFooter: {
    marginTop: SIZES.medium,
    borderTopWidth: 1,
    borderTopColor: COLORS.gray + "20",
    paddingTop: SIZES.medium,
  },
  totalRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 2,
  },
  totalLabel: {
    fontSize: SIZES.font,
    color: COLORS.textLight,
  },
  totalValue: {
    fontSize: SIZES.font,
    color: COLORS.text,
  },
  grandTotalRow: {
    marginTop: SIZES.small,
    paddingTop: SIZES.small,
    borderTopWidth: 1,
    borderTopColor: COLORS.gray + "20",
  },
  grandTotalLabel: {
    fontSize: SIZES.medium,
    fontFamily: FONTS.bold,
    color: COLORS.text,
  },
  grandTotalValue: {
    fontSize: SIZES.large,
    fontFamily: FONTS.bold,
    color: COLORS.primary,
  },
  cartButtons: {
    flexDirection: "row",
    marginTop: SIZES.medium,
    gap: SIZES.small,
  },
  orderButton: {
    flex: 1,
  },
  billButton: {
    flex: 1,
  },
  fab: {
    position: "absolute",
    bottom: 20,
    right: 20,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: COLORS.primary,
    justifyContent: "center",
    alignItems: "center",
  },
  fabBadge: {
    position: "absolute",
    top: -5,
    right: -5,
    backgroundColor: COLORS.error,
    width: 22,
    height: 22,
    borderRadius: 11,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 2,
    borderColor: COLORS.white,
  },
  fabBadgeText: {
    color: COLORS.white,
    fontSize: 10,
    fontFamily: FONTS.bold,
  },
});

