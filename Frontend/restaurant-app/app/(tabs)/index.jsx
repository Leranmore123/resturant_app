import { StatusBar } from "expo-status-bar";
import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  TouchableOpacity,
  Image,
  FlatList,
  ActivityIndicator,
  RefreshControl,
  Alert,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Icon from "react-native-vector-icons/MaterialCommunityIcons";
import { COLORS, SIZES, FONTS, SHADOWS } from "../../constants/theme";
import { useRouter } from "expo-router";
import { useCart } from "../../context/CartProvider";
import { useAuth } from "../../context/AuthContext";
import { menuAPI } from "../../api/menu";

const HomeScreen = () => {
  const router = useRouter();
  const { getItemCount } = useCart();
  const { user } = useAuth();
  const [searchQuery, setSearchQuery] = useState("");
  const [refreshing, setRefreshing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [categories, setCategories] = useState([]);
  const [featuredItems, setFeaturedItems] = useState([]);
  const [offers, setOffers] = useState([]);

  useEffect(() => {
    loadHomeData();
  }, []);

  const loadHomeData = async () => {
    setLoading(true);
    try {
      const data = await menuAPI.getHomeData();
      setCategories(Array.isArray(data.categories) ? data.categories : []);
      setFeaturedItems(Array.isArray(data.featured) ? data.featured : []);
      setOffers(Array.isArray(data.offers) ? data.offers : []);
    } catch (error) {
      Alert.alert("Error", "Failed to load data. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadHomeData();
    setRefreshing(false);
  };

  // 🔥 મહત્વનું: રોલ પ્રમાણે નેવિગેશન
  const handleProfilePress = () => {
    if (!user) {
      router.push("/login");
      return;
    }

    // રોલ-બેઝ્ડ રીડાયરેક્ટ
    if (user.role === "admin") {
      router.push("/admin");
    } else if (user.role === "kitchen") {
      router.push("/kitchen/dashboard");
    } else if (user.role === "waiter") {
      router.push("/waiter/tables");
    } else {
      router.push("/profile");
    }
  };

  const renderCategoryItem = ({ item }) => (
    <TouchableOpacity
      style={styles.categoryItem}
      onPress={() =>
        router.push({
          pathname: "/menu",
          params: { category: item.name },
        })
      }
    >
      <View
        style={[styles.categoryIcon, { backgroundColor: item.color + "20" }]}
      >
        <Icon name={item.icon} size={28} color={item.color} />
      </View>
      <Text style={styles.categoryName}>{item.name}</Text>
    </TouchableOpacity>
  );

  const renderFeaturedItem = ({ item }) => (
    <TouchableOpacity
      style={[styles.featuredCard, SHADOWS.medium]}
      onPress={() => router.push(`/menu/${item.id}`)}
    >
      <Image source={{ uri: item.image }} style={styles.featuredImage} />
      <View style={styles.featuredBadge}>
        <Icon name="clock-outline" size={12} color={COLORS.white} />
        <Text style={styles.featuredBadgeText}>
          {item.preparation_time} min
        </Text>
      </View>
      <View style={styles.featuredContent}>
        <Text style={styles.featuredName}>{item.name}</Text>
        <View style={styles.featuredRating}>
          <Icon name="star" size={16} color={COLORS.warning} />
          <Text style={styles.featuredRatingText}>{item.rating}</Text>
          <Text style={styles.featuredReviews}>({item.reviews_count}+)</Text>
        </View>
        <View style={styles.featuredFooter}>
          <Text style={styles.featuredPrice}>₹{item.price}</Text>
          <TouchableOpacity
            style={styles.addButton}
            onPress={() => {
              Alert.alert("Added", `${item.name} added to cart`);
            }}
          >
            <Icon name="plus" size={20} color={COLORS.white} />
          </TouchableOpacity>
        </View>
      </View>
    </TouchableOpacity>
  );

  const renderOfferItem = ({ item }) => (
    <TouchableOpacity
      style={[styles.offerCard, { backgroundColor: item.color }]}
      onPress={() => Alert.alert("Offer Code", `Use code: ${item.code}`)}
    >
      <View style={styles.offerContent}>
        <Text style={styles.offerTitle}>{item.title}</Text>
        <Text style={styles.offerDescription}>{item.description}</Text>
        <Text style={styles.offerCode}>{item.code}</Text>
      </View>
    </TouchableOpacity>
  );

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={COLORS.primary} />
        <Text style={styles.loadingText}>Loading delicious food...</Text>
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar style="auto" />

      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.greeting}>
            Hello, {user?.first_name || user?.username || "Guest"}! 👋
          </Text>
          <Text style={styles.subGreeting}>
            What would you like to eat today?
          </Text>
        </View>
        <TouchableOpacity
          style={styles.profileButton}
          onPress={handleProfilePress} // 🔥 અપડેટ કરેલ ફંક્શન
        >
          {user?.profile_image ? (
            <Image
              source={{ uri: user.profile_image }}
              style={styles.profileImage}
            />
          ) : (
            <View style={[styles.profileImage, styles.profilePlaceholder]}>
              <Icon name="account" size={30} color={COLORS.white} />
            </View>
          )}
        </TouchableOpacity>
      </View>

      {/* Search Bar */}
      <TouchableOpacity
        style={styles.searchContainer}
        onPress={() => router.push("/menu")}
      >
        <Icon name="magnify" size={24} color={COLORS.gray} />
        <Text style={styles.searchPlaceholder}>Search for food...</Text>
        <View style={styles.filterBadge}>
          <Icon name="tune" size={20} color={COLORS.white} />
        </View>
      </TouchableOpacity>

      <ScrollView
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        showsVerticalScrollIndicator={false}
      >
        {/* Categories */}
        <View style={styles.categoriesSection}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Categories</Text>
            <TouchableOpacity onPress={() => router.push("/menu")}>
              <Text style={styles.seeAllText}>See All</Text>
            </TouchableOpacity>
          </View>
          <FlatList
            data={categories}
            renderItem={renderCategoryItem}
            keyExtractor={(item) => item.id.toString()}
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.categoriesList}
          />
        </View>

        {/* Offers */}
        {offers.length > 0 && (
          <View style={styles.offersSection}>
            <Text style={styles.sectionTitle}>Special Offers</Text>
            <FlatList
              data={offers}
              renderItem={renderOfferItem}
              keyExtractor={(item) => item.id.toString()}
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.offersList}
            />
          </View>
        )}

        {/* Quick Actions - Role Based */}
        <View style={styles.quickActions}>
          {user?.role === "admin" ? (
            // એડમિન માટે
            <TouchableOpacity
              style={[styles.actionCard, { backgroundColor: COLORS.primary }]}
              onPress={() => router.push("/admin")}
            >
              <Icon name="view-dashboard" size={28} color={COLORS.white} />
              <Text style={styles.actionText}>Dashboard</Text>
            </TouchableOpacity>
          ) : user?.role === "waiter" ? (
            // વેઇટર માટે
            <TouchableOpacity
              style={[styles.actionCard, { backgroundColor: COLORS.primary }]}
              onPress={() => router.push("/waiter/tables")}
            >
              <Icon name="table-furniture" size={28} color={COLORS.white} />
              <Text style={styles.actionText}>Manage Tables</Text>
            </TouchableOpacity>
          ) : (
            // કસ્ટમર માટે
            <TouchableOpacity
              style={[styles.actionCard, { backgroundColor: COLORS.primary }]}
              onPress={() => router.push("/booking")}
            >
              <Icon name="table-furniture" size={28} color={COLORS.white} />
              <Text style={styles.actionText}>Book Table</Text>
            </TouchableOpacity>
          )}

          {user?.role === "kitchen" ? (
            // કિચન માટે
            <TouchableOpacity
              style={[styles.actionCard, { backgroundColor: COLORS.secondary }]}
              onPress={() => router.push("/kitchen/dashboard")}
            >
              <Icon name="food" size={28} color={COLORS.white} />
              <Text style={styles.actionText}>Kitchen</Text>
            </TouchableOpacity>
          ) : user?.role === "admin" ? (
            // એડમિન માટે અન્ય વિકલ્પ
            <TouchableOpacity
              style={[styles.actionCard, { backgroundColor: COLORS.secondary }]}
              onPress={() => router.push("/admin/analytics")}
            >
              <Icon name="chart-box" size={28} color={COLORS.white} />
              <Text style={styles.actionText}>Analytics</Text>
            </TouchableOpacity>
          ) : (
            // કસ્ટમર માટે
            <TouchableOpacity
              style={[styles.actionCard, { backgroundColor: COLORS.secondary }]}
              onPress={() => router.push("/orders")}
            >
              <Icon name="history" size={28} color={COLORS.white} />
              <Text style={styles.actionText}>Orders</Text>
            </TouchableOpacity>
          )}

          {/* Loyalty - બધા માટે કોમન */}
          <TouchableOpacity
            style={[styles.actionCard, { backgroundColor: COLORS.success }]}
            onPress={() => router.push("/loyalty")}
          >
            <Icon name="star" size={28} color={COLORS.white} />
            <Text style={styles.actionText}>Loyalty</Text>
          </TouchableOpacity>
        </View>

        {/* Featured Items */}
        {featuredItems.length > 0 && (
          <View style={styles.featuredSection}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Featured Items</Text>
              <TouchableOpacity onPress={() => router.push("/menu")}>
                <Text style={styles.seeAllText}>View All</Text>
              </TouchableOpacity>
            </View>
            <FlatList
              data={featuredItems}
              renderItem={renderFeaturedItem}
              keyExtractor={(item) => item.id.toString()}
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.featuredList}
            />
          </View>
        )}

        {/* QR Scanner */}
        <TouchableOpacity
          style={[styles.qrCard, SHADOWS.medium]}
          onPress={() => router.push("/scan-table")}
        >
          <View style={styles.qrContent}>
            <Icon name="qrcode-scan" size={40} color={COLORS.white} />
            <View style={styles.qrText}>
              <Text style={styles.qrTitle}>Scan QR at Table</Text>
              <Text style={styles.qrSubtitle}>
                Order directly from your table
              </Text>
            </View>
          </View>
          <Icon name="arrow-right" size={24} color={COLORS.white} />
        </TouchableOpacity>

        <View style={styles.bottomSpace} />
      </ScrollView>

      {/* Cart FAB */}
      <TouchableOpacity
        style={[styles.fab, SHADOWS.medium]}
        onPress={() => router.push("/cart")}
      >
        <Icon name="cart" size={24} color={COLORS.white} />
        {getItemCount() > 0 && (
          <View style={styles.cartBadge}>
            <Text style={styles.cartBadgeText}>{getItemCount()}</Text>
          </View>
        )}
      </TouchableOpacity>
    </SafeAreaView>
  );
};

// Styles (અગાઉ આપેલ છે એ જ રાખો)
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
  },
  greeting: {
    fontSize: SIZES.large,
    fontFamily: FONTS.bold,
    color: COLORS.text,
  },
  subGreeting: {
    fontSize: SIZES.small,
    color: COLORS.textLight,
    marginTop: 2,
  },
  profileButton: {
    width: 50,
    height: 50,
    borderRadius: 25,
    overflow: "hidden",
    borderWidth: 2,
    borderColor: COLORS.primary,
  },
  profileImage: {
    width: "100%",
    height: "100%",
  },
  profilePlaceholder: {
    backgroundColor: COLORS.primary,
    justifyContent: "center",
    alignItems: "center",
  },
  searchContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: COLORS.white,
    marginHorizontal: SIZES.medium,
    marginVertical: SIZES.medium,
    paddingHorizontal: SIZES.medium,
    paddingVertical: SIZES.small,
    borderRadius: SIZES.base * 3,
    borderWidth: 1,
    borderColor: COLORS.gray + "20",
    ...SHADOWS.light,
  },
  searchPlaceholder: {
    flex: 1,
    marginLeft: SIZES.small,
    fontSize: SIZES.font,
    color: COLORS.textLight,
  },
  filterBadge: {
    backgroundColor: COLORS.primary,
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: "center",
    alignItems: "center",
  },
  categoriesSection: {
    marginTop: SIZES.small,
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: SIZES.medium,
    marginBottom: SIZES.small,
  },
  sectionTitle: {
    fontSize: SIZES.medium,
    fontFamily: FONTS.bold,
    color: COLORS.text,
  },
  seeAllText: {
    fontSize: SIZES.small,
    color: COLORS.primary,
  },
  categoriesList: {
    paddingHorizontal: SIZES.medium,
  },
  categoryItem: {
    alignItems: "center",
    marginRight: SIZES.medium,
    width: 70,
  },
  categoryIcon: {
    width: 60,
    height: 60,
    borderRadius: 30,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 4,
  },
  categoryName: {
    fontSize: SIZES.small,
    color: COLORS.text,
    textAlign: "center",
  },
  offersSection: {
    marginTop: SIZES.medium,
  },
  offersList: {
    paddingHorizontal: SIZES.medium,
  },
  offerCard: {
    width: 200,
    height: 120,
    borderRadius: SIZES.base * 2,
    padding: SIZES.medium,
    marginRight: SIZES.medium,
    justifyContent: "center",
  },
  offerContent: {
    flex: 1,
    justifyContent: "center",
  },
  offerTitle: {
    fontSize: SIZES.large,
    fontFamily: FONTS.bold,
    color: COLORS.white,
  },
  offerDescription: {
    fontSize: SIZES.small,
    color: COLORS.white,
    marginTop: 2,
  },
  offerCode: {
    fontSize: SIZES.font,
    fontFamily: FONTS.bold,
    color: COLORS.white,
    marginTop: 4,
  },
  quickActions: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingHorizontal: SIZES.medium,
    paddingVertical: SIZES.medium,
    gap: SIZES.small,
  },
  actionCard: {
    flex: 1,
    padding: SIZES.medium,
    borderRadius: SIZES.base * 2,
    alignItems: "center",
    ...SHADOWS.light,
  },
  actionText: {
    color: COLORS.white,
    fontSize: SIZES.small,
    marginTop: 4,
  },
  featuredSection: {
    marginTop: SIZES.small,
  },
  featuredList: {
    paddingHorizontal: SIZES.medium,
  },
  featuredCard: {
    width: 280,
    backgroundColor: COLORS.white,
    borderRadius: SIZES.base * 2,
    marginRight: SIZES.medium,
    overflow: "hidden",
  },
  featuredImage: {
    width: "100%",
    height: 150,
  },
  featuredBadge: {
    position: "absolute",
    top: SIZES.small,
    right: SIZES.small,
    backgroundColor: "rgba(0,0,0,0.6)",
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: SIZES.small,
    paddingVertical: 4,
    borderRadius: SIZES.base,
  },
  featuredBadgeText: {
    color: COLORS.white,
    fontSize: 10,
    marginLeft: 4,
  },
  featuredContent: {
    padding: SIZES.medium,
  },
  featuredName: {
    fontSize: SIZES.medium,
    fontFamily: FONTS.bold,
    color: COLORS.text,
  },
  featuredRating: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 4,
  },
  featuredRatingText: {
    fontSize: SIZES.small,
    marginLeft: 4,
  },
  featuredReviews: {
    fontSize: SIZES.small,
    color: COLORS.textLight,
    marginLeft: 4,
  },
  featuredFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: SIZES.small,
  },
  featuredPrice: {
    fontSize: SIZES.large,
    fontFamily: FONTS.bold,
    color: COLORS.primary,
  },
  addButton: {
    backgroundColor: COLORS.primary,
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: "center",
    alignItems: "center",
  },
  qrCard: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: COLORS.secondary,
    marginHorizontal: SIZES.medium,
    marginVertical: SIZES.medium,
    padding: SIZES.medium,
    borderRadius: SIZES.base * 2,
  },
  qrContent: {
    flexDirection: "row",
    alignItems: "center",
    gap: SIZES.medium,
  },
  qrText: {
    flex: 1,
  },
  qrTitle: {
    fontSize: SIZES.medium,
    fontFamily: FONTS.bold,
    color: COLORS.white,
  },
  qrSubtitle: {
    fontSize: SIZES.small,
    color: COLORS.white,
    marginTop: 2,
  },
  bottomSpace: {
    height: 80,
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
    elevation: 8,
  },
  cartBadge: {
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
  cartBadgeText: {
    color: COLORS.white,
    fontSize: 10,
    fontFamily: FONTS.bold,
  },
});

export default HomeScreen;
