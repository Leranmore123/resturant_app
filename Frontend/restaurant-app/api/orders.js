import api from "./config";
import AsyncStorage from "@react-native-async-storage/async-storage";

export const ordersAPI = {
  // Create Order
  createOrder: async (orderData) => {
    try {
      const response = await api.post("/orders/", orderData);
      return response.data;
    } catch (error) {
      console.error("createOrder error:", error.response?.data || error);
      throw error.response?.data || { message: "Network error" };
    }
  },

  // Get All Orders
  getOrders: async () => {
    try {
      const response = await api.get("/orders/");
      console.log("Orders API response:", response.data);

      // ખાતરી કરો કે response.data array છે
      if (Array.isArray(response.data)) {
        return response.data;
      } else if (
        response.data.results &&
        Array.isArray(response.data.results)
      ) {
        // Paginated response માટે
        return response.data.results;
      } else {
        console.warn("Orders data is not an array:", response.data);
        return [];
      }
    } catch (error) {
      console.error(
        "getOrders error:",
        error.response?.status,
        error.response?.data,
      );

      // 401 Unauthorized એરર માટે ખાસ હેન્ડલિંગ
      if (error.response?.status === 401) {
        // ટોકન રિફ્રેશ કરવાનો પ્રયત્ન કરો
        try {
          const refreshToken = await AsyncStorage.getItem("refresh_token");
          if (refreshToken) {
            const refreshResponse = await api.post("/auth/token/refresh/", {
              refresh: refreshToken,
            });

            if (refreshResponse.data.access) {
              await AsyncStorage.setItem(
                "access_token",
                refreshResponse.data.access,
              );
              // ફરીથી ઓર્ડર મેળવવાનો પ્રયત્ન કરો
              const retryResponse = await api.get("/orders/");

              if (Array.isArray(retryResponse.data)) {
                return retryResponse.data;
              } else if (
                retryResponse.data.results &&
                Array.isArray(retryResponse.data.results)
              ) {
                return retryResponse.data.results;
              }
            }
          }
        } catch (refreshError) {
          console.error("Token refresh failed:", refreshError);
          // લોગઆઉટ કરો - પણ એરર ન ફેંકો, ખાલી array return કરો
          await AsyncStorage.multiRemove([
            "access_token",
            "refresh_token",
            "user",
          ]);
        }
      }

      return []; // Error આવે તો ખાલી array return કરો
    }
  },

  // Get Single Order
  getOrder: async (id) => {
    try {
      const response = await api.get(`/orders/${id}/`);
      return response.data;
    } catch (error) {
      console.error("getOrder error:", error.response?.data || error);
      throw error.response?.data || { message: "Network error" };
    }
  },

  // Cancel Order
  cancelOrder: async (id) => {
    try {
      const response = await api.post(`/orders/${id}/cancel/`);
      return response.data;
    } catch (error) {
      console.error("cancelOrder error:", error.response?.data || error);
      throw error.response?.data || { message: "Network error" };
    }
  },

  // Track Order
  trackOrder: async (id) => {
    try {
      const response = await api.get(`/orders/${id}/track/`);
      return response.data;
    } catch (error) {
      console.error("trackOrder error:", error.response?.data || error);
      throw error.response?.data || { message: "Network error" };
    }
  },

  // Get Active Orders
  getActiveOrders: async () => {
    try {
      const response = await api.get("/orders/active/");
      return Array.isArray(response.data) ? response.data : [];
    } catch (error) {
      console.error("getActiveOrders error:", error);
      return [];
    }
  },

  // Get Order History
  getOrderHistory: async () => {
    try {
      const response = await api.get("/orders/history/");
      return Array.isArray(response.data) ? response.data : [];
    } catch (error) {
      console.error("getOrderHistory error:", error);
      return [];
    }
  },
};
