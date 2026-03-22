import React from "react";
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
import { COLORS, SIZES, FONTS, SHADOWS } from "../../constants/theme";
import { useRouter } from "expo-router";
import { useAuth } from "../../context/AuthContext";

export default function AdminProfileScreen() {
  const router = useRouter();
  const { user, logout } = useAuth();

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

  const menuItems = [
    {
      section: "Admin Settings",
      items: [
        { icon: "cog", label: "General Settings", route: "/admin/settings" },
        { icon: "bell", label: "Notifications", route: "/admin/notifications" },
        { icon: "shield", label: "Security", route: "/admin/security" },
      ],
    },
    {
      section: "Restaurant Info",
      items: [
        {
          icon: "store",
          label: "Restaurant Details",
          route: "/admin/restaurant",
        },
        { icon: "clock", label: "Business Hours", route: "/admin/hours" },
        { icon: "currency-usd", label: "Tax Settings", route: "/admin/tax" },
      ],
    },
  ];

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
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Icon name="arrow-left" size={24} color={COLORS.text} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Admin Profile</Text>
        <TouchableOpacity onPress={handleLogout}>
          <Icon name="logout" size={24} color={COLORS.error} />
        </TouchableOpacity>
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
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
            <View style={styles.roleBadge}>
              <Text style={styles.roleText}>ADMIN</Text>
            </View>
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

        {/* Version Info */}
        <Text style={styles.versionText}>Admin Dashboard v1.0.0</Text>
      </ScrollView>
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
  roleBadge: {
    backgroundColor: COLORS.primary + "20",
    paddingHorizontal: SIZES.small,
    paddingVertical: 2,
    borderRadius: SIZES.base,
    alignSelf: "flex-start",
    marginTop: 4,
  },
  roleText: {
    color: COLORS.primary,
    fontSize: 10,
    fontFamily: FONTS.bold,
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
  versionText: {
    textAlign: "center",
    fontSize: SIZES.small,
    color: COLORS.textLight,
    marginTop: SIZES.large,
    marginBottom: SIZES.large,
  },
});
