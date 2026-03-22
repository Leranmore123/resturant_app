import AsyncStorage from "@react-native-async-storage/async-storage";

export const storage = {
  // Set item
  set: async (key, value) => {
    try {
      const jsonValue = JSON.stringify(value);
      await AsyncStorage.setItem(key, jsonValue);
    } catch (error) {
      console.error("Error saving to storage:", error);
    }
  },

  // Get item
  get: async (key) => {
    try {
      const jsonValue = await AsyncStorage.getItem(key);
      return jsonValue != null ? JSON.parse(jsonValue) : null;
    } catch (error) {
      console.error("Error reading from storage:", error);
      return null;
    }
  },

  // Remove item
  remove: async (key) => {
    try {
      await AsyncStorage.removeItem(key);
    } catch (error) {
      console.error("Error removing from storage:", error);
    }
  },

  // Clear all
  clear: async () => {
    try {
      await AsyncStorage.clear();
    } catch (error) {
      console.error("Error clearing storage:", error);
    }
  },

  // Cart specific
  cart: {
    save: async (items) => storage.set("cart", items),
    load: async () => storage.get("cart"),
    clear: async () => storage.remove("cart"),
  },

  // User specific
  user: {
    save: async (userData) => storage.set("user", userData),
    load: async () => storage.get("user"),
    clear: async () => storage.remove("user"),
  },

  // Token specific
  tokens: {
    save: async (accessToken, refreshToken) => {
      await storage.set("access_token", accessToken);
      await storage.set("refresh_token", refreshToken);
    },
    clear: async () => {
      await storage.remove("access_token");
      await storage.remove("refresh_token");
    },
    getAccess: async () => storage.get("access_token"),
    getRefresh: async () => storage.get("refresh_token"),
  },
};
