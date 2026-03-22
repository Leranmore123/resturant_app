import React from "react";
import { View, Text, Image, TouchableOpacity, StyleSheet } from "react-native";
import Icon from "react-native-vector-icons/MaterialCommunityIcons";
import { COLORS, SIZES, FONTS, SHADOWS } from "../constants/theme";

const FoodCard = ({ item, onPress, onAddToCart }) => {
  console.log("FoodCard item:", item.name, "Category:", item.category_name);
  return (
    <TouchableOpacity
      style={[styles.container, SHADOWS.light]}
      onPress={onPress}
    >
      <Image source={{ uri: item.image }} style={styles.image} />

      <View style={styles.badges}>
        {item.is_vegetarian && (
          <View style={[styles.badge, { backgroundColor: COLORS.success }]}>
            <Icon name="leaf" size={12} color={COLORS.white} />
          </View>
        )}
        {item.is_spicy && (
          <View style={[styles.badge, { backgroundColor: COLORS.error }]}>
            <Icon name="chili-mild" size={12} color={COLORS.white} />
          </View>
        )}
      </View>

      <View style={styles.content}>
        <Text style={styles.name} numberOfLines={1}>
          {item.name}
        </Text>
        <Text style={styles.description} numberOfLines={2}>
          {item.description}
        </Text>

        <View style={styles.footer}>
          <Text style={styles.price}>₹{item.price}</Text>
          <TouchableOpacity
            style={styles.addButton}
            onPress={() => onAddToCart?.(item)}
          >
            <Icon name="plus" size={20} color={COLORS.white} />
          </TouchableOpacity>
        </View>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: COLORS.white,
    borderRadius: SIZES.base * 2,
    marginBottom: SIZES.medium,
    overflow: "hidden",
    position: "relative",
  },
  image: {
    width: "100%",
    height: 150,
  },
  badges: {
    position: "absolute",
    top: SIZES.small,
    left: SIZES.small,
    flexDirection: "row",
    gap: 4,
  },
  badge: {
    width: 24,
    height: 24,
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
  },
  content: {
    padding: SIZES.medium,
  },
  name: {
    fontSize: SIZES.medium,
    fontFamily: FONTS.bold,
    color: COLORS.text,
    marginBottom: 4,
  },
  description: {
    fontSize: SIZES.small,
    color: COLORS.textLight,
    marginBottom: SIZES.small,
    lineHeight: 18,
  },
  footer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  price: {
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
});

export default FoodCard;
