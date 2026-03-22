import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  Alert,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Icon from "react-native-vector-icons/MaterialCommunityIcons";
import { COLORS, SIZES, FONTS, SHADOWS } from "../../constants/theme"; // આ લાઇન સુધારેલી છે
import { useRouter } from "expo-router";
import { useAuth } from "../../context/AuthContext";

const ProfileScreen = () => {
  const router = useRouter();
  const { user, logout } = useAuth();

  const menuItems = [
    {
      section: "Account",
      items: [
        { icon: "account-edit", label: "Edit Profile", route: "/edit-profile" },
        { icon: "map-marker", label: "My Addresses", route: "/addresses" },
        {
          icon: "credit-card",
          label: "Payment Methods",
          route: "/payment-methods",
        },
      ],
    },
    {
      section: "Orders & Bookings",
      items: [
        { icon: "history", label: "Order History", route: "/orders" },
        { icon: "calendar", label: "My Bookings", route: "/bookings" },
        { icon: "star", label: "Loyalty Program", route: "/loyalty" },
      ],
    },
    {
      section: "Support",
      items: [
        { icon: "help-circle", label: "Help Center", route: "/help" },
        { icon: "chat", label: "Contact Us", route: "/contact" },
        { icon: "file-document", label: "Terms & Conditions", route: "/terms" },
      ],
    },
  ];

  const handleLogout = () => {
    Alert.alert("Logout", "Are you sure you want to logout?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Logout",
        style: "destructive",
        onPress: async () => {
          await logout();
          router.replace("/login");
        },
      },
    ]);
  };

  const MenuItem = ({ item }) => (
    <TouchableOpacity
      style={styles.menuItem}
      onPress={() => router.push(item.route)}
    >
      <View style={styles.menuItemLeft}>
        <Icon name={item.icon} size={22} color={COLORS.primary} />
        <Text style={styles.menuItemLabel}>{item.label}</Text>
      </View>
      <Icon name="chevron-right" size={20} color={COLORS.gray} />
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Profile</Text>
        </View>

        {/* Profile Card */}
        <View style={[styles.profileCard, SHADOWS.medium]}>
          {user?.profile_image ? (
            <Image
              source={{ uri: user.profile_image }}
              style={styles.profileImage}
            />
          ) : (
            <View style={[styles.profileImage, styles.profilePlaceholder]}>
              <Icon name="account" size={40} color={COLORS.white} />
            </View>
          )}
          <View style={styles.profileInfo}>
            <Text style={styles.profileName}>
              {user?.first_name} {user?.last_name}
            </Text>
            <Text style={styles.profileEmail}>{user?.email}</Text>
            <Text style={styles.profilePhone}>{user?.phone}</Text>
          </View>
        </View>

        {/* Menu Sections */}
        {menuItems.map((section, index) => (
          <View key={index} style={styles.menuSection}>
            <Text style={styles.sectionTitle}>{section.section}</Text>
            <View style={[styles.menuContainer, SHADOWS.light]}>
              {section.items.map((item, itemIndex) => (
                <MenuItem key={itemIndex} item={item} />
              ))}
            </View>
          </View>
        ))}

        {/* Logout Button */}
        <TouchableOpacity
          style={[styles.logoutButton, SHADOWS.light]}
          onPress={handleLogout}
        >
          <Icon name="logout" size={22} color={COLORS.error} />
          <Text style={styles.logoutText}>Logout</Text>
        </TouchableOpacity>

        {/* App Version */}
        <Text style={styles.versionText}>Version 1.0.0</Text>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  header: {
    paddingHorizontal: SIZES.medium,
    paddingVertical: SIZES.base,
  },
  headerTitle: {
    fontSize: SIZES.large,
    fontFamily: FONTS.bold,
    color: COLORS.text,
  },
  profileCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: COLORS.white,
    marginHorizontal: SIZES.medium,
    marginVertical: SIZES.small,
    padding: SIZES.medium,
    borderRadius: SIZES.base * 2,
  },
  profileImage: {
    width: 70,
    height: 70,
    borderRadius: 35,
    marginRight: SIZES.medium,
  },
  profilePlaceholder: {
    backgroundColor: COLORS.primary,
    justifyContent: "center",
    alignItems: "center",
  },
  profileInfo: {
    flex: 1,
  },
  profileName: {
    fontSize: SIZES.medium,
    fontFamily: FONTS.bold,
    color: COLORS.text,
  },
  profileEmail: {
    fontSize: SIZES.small,
    color: COLORS.textLight,
    marginTop: 2,
  },
  profilePhone: {
    fontSize: SIZES.small,
    color: COLORS.textLight,
    marginTop: 2,
  },
  menuSection: {
    marginTop: SIZES.medium,
  },
  sectionTitle: {
    fontSize: SIZES.medium,
    fontFamily: FONTS.bold,
    color: COLORS.text,
    paddingHorizontal: SIZES.medium,
    marginBottom: SIZES.small,
  },
  menuContainer: {
    backgroundColor: COLORS.white,
    marginHorizontal: SIZES.medium,
    borderRadius: SIZES.base * 2,
    overflow: "hidden",
  },
  menuItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: SIZES.medium,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.gray + "20",
  },
  menuItemLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: SIZES.small,
  },
  menuItemLabel: {
    fontSize: SIZES.font,
    color: COLORS.text,
  },
  logoutButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: COLORS.white,
    marginHorizontal: SIZES.medium,
    marginTop: SIZES.large,
    marginBottom: SIZES.small,
    padding: SIZES.medium,
    borderRadius: SIZES.base * 2,
    gap: SIZES.small,
  },
  logoutText: {
    fontSize: SIZES.medium,
    color: COLORS.error,
    fontFamily: FONTS.medium,
  },
  versionText: {
    textAlign: "center",
    fontSize: SIZES.small,
    color: COLORS.textLight,
    marginBottom: SIZES.large,
  },
});

export default ProfileScreen;
