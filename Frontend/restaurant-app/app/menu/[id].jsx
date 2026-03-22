import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Image,
  TouchableOpacity,
  ActivityIndicator,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Icon from "react-native-vector-icons/MaterialCommunityIcons";
import { COLORS, SIZES, FONTS, SHADOWS } from "../../constants/theme";
import { useLocalSearchParams, useRouter } from "expo-router";
import { menuAPI } from "../../api/menu";
import { useCart } from "../../context/CartProvider";
import Button from "../../components/Button";

export default function MenuItemScreen() {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const { addToCart } = useCart();
  const [item, setItem] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    loadData();
  }, [id]);

  const loadData = async () => {
    setLoading(true);
    try {
      const itemData = await menuAPI.getMenuItem(id);
      setItem(itemData);

      const reviewsData = await menuAPI.getReviews(id);
      setReviews(reviewsData.reviews || []);
    } catch (error) {
      console.error("Error loading item:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddToCart = () => {
    addToCart(item, quantity);
    router.push("/cart");
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={COLORS.primary} />
      </View>
    );
  }

  if (!item) {
    return (
      <View style={styles.errorContainer}>
        <Icon name="food-off" size={64} color={COLORS.error} />
        <Text style={styles.errorText}>Item not found</Text>
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity
            onPress={() => router.back()}
            style={styles.backButton}
          >
            <Icon name="arrow-left" size={24} color={COLORS.white} />
          </TouchableOpacity>
        </View>

        {/* Image */}
        <Image source={{ uri: item.image }} style={styles.image} />

        {/* Content */}
        <View style={styles.content}>
          {/* Title Section */}
          <View style={styles.titleSection}>
            <View>
              <Text style={styles.category}>{item.category_name}</Text>
              <Text style={styles.name}>{item.name}</Text>
            </View>
            <View style={styles.badges}>
              {item.is_vegetarian && (
                <View
                  style={[styles.badge, { backgroundColor: COLORS.success }]}
                >
                  <Icon name="leaf" size={16} color={COLORS.white} />
                </View>
              )}
              {item.is_spicy && (
                <View style={[styles.badge, { backgroundColor: COLORS.error }]}>
                  <Icon name="chili-mild" size={16} color={COLORS.white} />
                </View>
              )}
            </View>
          </View>

          {/* Rating */}
          <View style={styles.ratingContainer}>
            <Icon name="star" size={20} color={COLORS.warning} />
            <Text style={styles.rating}>{item.rating}</Text>
            <Text style={styles.reviews}>({item.reviews_count} reviews)</Text>
          </View>

          {/* Price */}
          <Text style={styles.price}>₹{item.price}</Text>

          {/* Description */}
          <Text style={styles.description}>{item.description}</Text>

          {/* Preparation Time */}
          <View style={styles.infoRow}>
            <Icon name="clock-outline" size={20} color={COLORS.primary} />
            <Text style={styles.infoText}>
              Preparation time: {item.preparation_time} minutes
            </Text>
          </View>

          {/* Quantity Selector */}
          <View style={styles.quantityContainer}>
            <Text style={styles.quantityLabel}>Quantity:</Text>
            <View style={styles.quantityControls}>
              <TouchableOpacity
                style={styles.quantityButton}
                onPress={() => setQuantity(Math.max(1, quantity - 1))}
              >
                <Icon name="minus" size={20} color={COLORS.primary} />
              </TouchableOpacity>
              <Text style={styles.quantity}>{quantity}</Text>
              <TouchableOpacity
                style={styles.quantityButton}
                onPress={() => setQuantity(quantity + 1)}
              >
                <Icon name="plus" size={20} color={COLORS.primary} />
              </TouchableOpacity>
            </View>
          </View>

          {/* Add to Cart Button */}
          <Button
            title={`Add to Cart - ₹${(item.price * quantity).toFixed(2)}`}
            onPress={handleAddToCart}
            size="large"
            style={styles.addButton}
          />

          {/* Reviews Section */}
          {reviews.length > 0 && (
            <View style={styles.reviewsSection}>
              <Text style={styles.reviewsTitle}>Customer Reviews</Text>
              {reviews.map((review) => (
                <View key={review.id} style={styles.reviewCard}>
                  <View style={styles.reviewHeader}>
                    <Text style={styles.reviewerName}>
                      {review.user_details?.username}
                    </Text>
                    <View style={styles.reviewRating}>
                      {[1, 2, 3, 4, 5].map((star) => (
                        <Icon
                          key={star}
                          name="star"
                          size={16}
                          color={
                            star <= review.rating ? COLORS.warning : COLORS.gray
                          }
                        />
                      ))}
                    </View>
                  </View>
                  <Text style={styles.reviewComment}>{review.comment}</Text>
                  <Text style={styles.reviewDate}>
                    {new Date(review.created_at).toLocaleDateString()}
                  </Text>
                </View>
              ))}
            </View>
          )}
        </View>
      </ScrollView>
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
  errorContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  errorText: {
    marginTop: SIZES.medium,
    fontSize: SIZES.large,
    color: COLORS.text,
  },
  header: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    zIndex: 10,
    padding: SIZES.medium,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "center",
    alignItems: "center",
  },
  image: {
    width: "100%",
    height: 300,
  },
  content: {
    padding: SIZES.large,
  },
  titleSection: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  category: {
    fontSize: SIZES.small,
    color: COLORS.primary,
    fontFamily: FONTS.medium,
  },
  name: {
    fontSize: SIZES.xxLarge,
    fontFamily: FONTS.bold,
    color: COLORS.text,
  },
  badges: {
    flexDirection: "row",
    gap: SIZES.small,
  },
  badge: {
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: "center",
    alignItems: "center",
  },
  ratingContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: SIZES.small,
  },
  rating: {
    fontSize: SIZES.medium,
    fontFamily: FONTS.bold,
    color: COLORS.text,
    marginLeft: 4,
  },
  reviews: {
    fontSize: SIZES.small,
    color: COLORS.textLight,
    marginLeft: 4,
  },
  price: {
    fontSize: SIZES.xxLarge,
    fontFamily: FONTS.bold,
    color: COLORS.primary,
    marginTop: SIZES.medium,
  },
  description: {
    fontSize: SIZES.font,
    color: COLORS.text,
    lineHeight: 24,
    marginTop: SIZES.medium,
  },
  infoRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: SIZES.medium,
    gap: SIZES.small,
  },
  infoText: {
    fontSize: SIZES.font,
    color: COLORS.textLight,
  },
  quantityContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: SIZES.large,
    paddingVertical: SIZES.medium,
    borderTopWidth: 1,
    borderTopColor: COLORS.gray + "20",
  },
  quantityLabel: {
    fontSize: SIZES.medium,
    fontFamily: FONTS.medium,
    color: COLORS.text,
  },
  quantityControls: {
    flexDirection: "row",
    alignItems: "center",
    gap: SIZES.medium,
  },
  quantityButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.surface,
    justifyContent: "center",
    alignItems: "center",
  },
  quantity: {
    fontSize: SIZES.large,
    fontFamily: FONTS.bold,
    color: COLORS.text,
    minWidth: 40,
    textAlign: "center",
  },
  addButton: {
    marginTop: SIZES.medium,
  },
  reviewsSection: {
    marginTop: SIZES.xxLarge,
  },
  reviewsTitle: {
    fontSize: SIZES.large,
    fontFamily: FONTS.bold,
    color: COLORS.text,
    marginBottom: SIZES.medium,
  },
  reviewCard: {
    backgroundColor: COLORS.surface,
    padding: SIZES.medium,
    borderRadius: SIZES.base * 2,
    marginBottom: SIZES.small,
  },
  reviewHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: SIZES.small,
  },
  reviewerName: {
    fontSize: SIZES.font,
    fontFamily: FONTS.bold,
    color: COLORS.text,
  },
  reviewRating: {
    flexDirection: "row",
    gap: 2,
  },
  reviewComment: {
    fontSize: SIZES.font,
    color: COLORS.text,
    lineHeight: 20,
  },
  reviewDate: {
    fontSize: SIZES.small,
    color: COLORS.textLight,
    marginTop: SIZES.small,
  },
});
