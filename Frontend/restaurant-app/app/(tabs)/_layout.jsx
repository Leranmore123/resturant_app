import { Tabs } from "expo-router";
import Icon from "react-native-vector-icons/MaterialCommunityIcons";
import { COLORS } from "../../constants/theme";
import { useCart } from "../../context/CartProvider";
import { View, Text } from "react-native";
import { useAuth } from "../../context/AuthContext";
import { useEffect } from "react";
import { router } from "expo-router";

export default function TabLayout() {
  const { getItemCount } = useCart();
  const { user, isAuthenticated } = useAuth();
  const cartCount = getItemCount();

  useEffect(() => {
    // જો યુઝર કસ્ટમર ન હોય તો તેના રોલ પ્રમાણે રીડાયરેક્ટ કરો
    if (isAuthenticated && user?.role && user.role !== "customer") {
      switch (user.role) {
        case "admin":
          router.replace("/admin");
          break;
        case "kitchen":
          router.replace("/kitchen/dashboard");
          break;
        case "waiter":
          router.replace("/waiter/tables");
          break;
      }
    }
  }, [isAuthenticated, user]);

  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: COLORS.primary,
        tabBarInactiveTintColor: COLORS.gray,
        tabBarStyle: {
          height: 60,
          paddingBottom: 8,
          paddingTop: 8,
        },
        headerShown: false,
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: "Home",
          tabBarIcon: ({ color, size }) => (
            <Icon name="home" size={size} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="menu"
        options={{
          title: "Menu",
          tabBarIcon: ({ color, size }) => (
            <Icon name="food" size={size} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="orders"
        options={{
          title: "Orders",
          tabBarIcon: ({ color, size }) => (
            <Icon name="history" size={size} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: "Profile",
          tabBarIcon: ({ color, size }) => (
            <Icon name="account" size={size} color={color} />
          ),
        }}
      />
    </Tabs>
  );
}
