import { Stack } from "expo-router";
import { useAuth } from "../../context/AuthContext";
import { useEffect } from "react";
import { router } from "expo-router";
import { View, Text, TouchableOpacity, StyleSheet, Alert } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Icon from "react-native-vector-icons/MaterialCommunityIcons";
import { COLORS, SIZES, FONTS } from "../../constants/theme";

export default function AdminLayout() {
  const { user, isAuthenticated, logout } = useAuth();

  useEffect(() => {
    if (!isAuthenticated) {
      router.replace("/login");
    } else if (user?.role !== "admin") {
      router.replace("/(tabs)");
    }
  }, [isAuthenticated, user]);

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

  return (
    <SafeAreaView style={styles.container}>
      {/* Admin Header with Logout Button */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <Icon name="view-dashboard" size={24} color={COLORS.primary} />
          <Text style={styles.headerTitle}>Admin Dashboard</Text>
        </View>

        {/* Logout Button */}
        <TouchableOpacity onPress={handleLogout} style={styles.logoutButton}>
          <Icon name="logout" size={24} color={COLORS.error} />
        </TouchableOpacity>
      </View>

      {/* Admin Navigation Tabs */}
      <View style={styles.tabBar}>
        <TouchableOpacity
          style={styles.tabItem}
          onPress={() => router.push("/admin")}
        >
          <Icon name="home" size={20} color={COLORS.primary} />
          <Text style={styles.tabText}>Home</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.tabItem}
          onPress={() => router.push("/admin/menu-manager")}
        >
          <Icon name="food" size={20} color={COLORS.textLight} />
          <Text style={styles.tabText}>Menu</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.tabItem}
          onPress={() => router.push("/admin/categories")}
        >
          <Icon name="shape" size={20} color={COLORS.textLight} />
          <Text style={styles.tabText}>Categories</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.tabItem}
          onPress={() => router.push("/admin/tables")}
        >
          <Icon name="table-furniture" size={20} color={COLORS.textLight} />
          <Text style={styles.tabText}>Tables</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.tabItem}
          onPress={() => router.push("/admin/inventory")}
        >
          <Icon name="package-variant" size={20} color={COLORS.textLight} />
          <Text style={styles.tabText}>Inventory</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.tabItem}
          onPress={() => router.push("/admin/orders")}
        >
          <Icon name="clipboard-list" size={20} color={COLORS.textLight} />
          <Text style={styles.tabText}>Orders</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.tabItem}
          onPress={() => router.push("/admin/analytics")}
        >
          <Icon name="chart-box" size={20} color={COLORS.textLight} />
          <Text style={styles.tabText}>Analytics</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.tabItem}
          onPress={() => router.push("/admin/users")}
        >
          <Icon name="account-group" size={20} color={COLORS.textLight} />
          <Text style={styles.tabText}>Users</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.tabItem}
          onPress={() => router.push("/admin/settings")}
        >
          <Icon name="cog" size={20} color={COLORS.textLight} />
          <Text style={styles.tabText}>Settings</Text>
        </TouchableOpacity>
      </View>

      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="index" />
        <Stack.Screen name="menu-manager" />
        <Stack.Screen name="categories" />
        <Stack.Screen name="tables" />
        <Stack.Screen name="inventory" />
        <Stack.Screen name="orders" />
        <Stack.Screen name="analytics" />
        <Stack.Screen name="users" />
        <Stack.Screen name="settings" />
      </Stack>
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
  headerLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: SIZES.small,
  },
  headerTitle: {
    fontSize: SIZES.large,
    fontFamily: FONTS.bold,
    color: COLORS.text,
  },
  logoutButton: {
    padding: 8,
    borderRadius: SIZES.base,
  },
  tabBar: {
    flexDirection: "row",
    flexWrap: "wrap",
    paddingHorizontal: SIZES.small,
    paddingVertical: SIZES.small,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.gray + "20",
  },
  tabItem: {
    width: "20%", // 5 items per row
    alignItems: "center",
    paddingVertical: SIZES.small,
    marginBottom: SIZES.small,
  },
  tabText: {
    fontSize: 10,
    color: COLORS.text,
    marginTop: 2,
  },
});
