import { Stack } from "expo-router";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { ThemeProvider, CartProvider, AuthProvider } from "../context";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { StyleSheet } from "react-native";
import { StatusBar } from "expo-status-bar";

export default function RootLayout() {
  return (
    <GestureHandlerRootView style={styles.container}>
      <AuthProvider>
        <ThemeProvider>
          <CartProvider>
            <SafeAreaProvider>
              <StatusBar style="auto" />
              <Stack
                screenOptions={{
                  headerShown: false,
                  animation: "slide_from_right",
                }}
              >
                <Stack.Screen name="(tabs)" />
                <Stack.Screen name="login" />
                <Stack.Screen name="register" />
                <Stack.Screen name="booking" />
                <Stack.Screen name="cart" />
                <Stack.Screen name="payment" />
                <Stack.Screen name="order-success" />
                <Stack.Screen name="menu/[id]" />
                <Stack.Screen name="order-tracking/[id]" />
                <Stack.Screen name="scan-table" />
                <Stack.Screen name="edit-profile" />
                <Stack.Screen name="waiter" />
                <Stack.Screen name="kitchen" />
                <Stack.Screen name="admin" />
              </Stack>
            </SafeAreaProvider>
          </CartProvider>
        </ThemeProvider>
      </AuthProvider>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});
