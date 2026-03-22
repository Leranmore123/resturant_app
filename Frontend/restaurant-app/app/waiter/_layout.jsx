import { Stack } from "expo-router";
import { useAuth } from "../../context/AuthContext";
import { useEffect } from "react";
import { router } from "expo-router";
import { View, Text, TouchableOpacity, StyleSheet, Alert } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Icon from "react-native-vector-icons/MaterialCommunityIcons";
import { COLORS, SIZES, FONTS } from "../../constants/theme";

export default function WaiterLayout() {
  const { user, isAuthenticated, logout } = useAuth();

  useEffect(() => {
    if (!isAuthenticated) {
      router.replace("/login");
    } else if (user?.role !== "waiter") {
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
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <Icon name="account-group" size={24} color={COLORS.primary} />
          <Text style={styles.headerTitle}>Waiter Dashboard</Text>
        </View>

        {/* Daily Orders Button */}
        <TouchableOpacity
          onPress={() => router.push("/waiter/daily-orders")}
          style={styles.dailyButton}
        >
          <Icon name="calendar-today" size={24} color={COLORS.primary} />
        </TouchableOpacity>

        {/* Logout Button */}
        <TouchableOpacity onPress={handleLogout} style={styles.logoutButton}>
          <Icon name="logout" size={24} color={COLORS.error} />
        </TouchableOpacity>
      </View>

      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="tables" />
        <Stack.Screen name="table-menu" />
        <Stack.Screen name="cart" />
        <Stack.Screen name="payment" />
        <Stack.Screen name="daily-orders" />
        <Stack.Screen name="table-order" />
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
  dailyButton: {
    padding: 8,
    borderRadius: SIZES.base,
  },
  logoutButton: {
    padding: 8,
    borderRadius: SIZES.base,
  },
});
