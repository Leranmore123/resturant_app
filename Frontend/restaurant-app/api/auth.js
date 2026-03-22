import api from "./config";
import AsyncStorage from "@react-native-async-storage/async-storage";

export const authAPI = {
  // Register
  register: async (userData) => {
    try {
      const response = await api.post("/auth/register/", userData);
      console.log("Register response:", response.data);

      if (response.data.success) {
        const { access, refresh } = response.data.tokens;
        await AsyncStorage.setItem("access_token", access);
        await AsyncStorage.setItem("refresh_token", refresh);
        await AsyncStorage.setItem("user", JSON.stringify(response.data.user));
      }
      return response.data;
    } catch (error) {
      console.error("Register error:", error.response?.data || error);
      throw error.response?.data || { message: "Network error" };
    }
  },

  // Login
  login: async (credentials) => {
    try {
      const response = await api.post("/auth/login/", credentials);
      console.log("Login response:", response.data); // ડીબગ માટે

      if (response.data.success) {
        const { access, refresh } = response.data.tokens;
        console.log("Saving tokens:", { access, refresh }); // ડીબગ માટે
        await AsyncStorage.setItem("access_token", access);
        await AsyncStorage.setItem("refresh_token", refresh);
        await AsyncStorage.setItem("user", JSON.stringify(response.data.user));
      }
      return response.data;
    } catch (error) {
      console.error("Login error:", error.response?.data || error);
      throw error.response?.data || { message: "Network error" };
    }
  },

  // Logout
  logout: async () => {
    await AsyncStorage.multiRemove(["access_token", "refresh_token", "user"]);
  },

  // Get Profile
  getProfile: async () => {
    try {
      const response = await api.get("/auth/profile/");
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: "Network error" };
    }
  },

  // Update Profile
  updateProfile: async (profileData) => {
    try {
      const response = await api.patch("/auth/profile/update/", profileData);
      if (response.data.success) {
        await AsyncStorage.setItem("user", JSON.stringify(response.data.user));
      }
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: "Network error" };
    }
  },

  // Refresh Token
  refreshToken: async (refresh) => {
    try {
      const response = await api.post("/auth/token/refresh/", { refresh });
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: "Network error" };
    }
  },
};
