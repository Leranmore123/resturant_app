import api from "./config";

export const kitchenAPI = {
  // કિચન ઓર્ડર મેળવો
  getKitchenOrders: async () => {
    try {
      const response = await api.get("/kitchen/orders/");
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: "Network error" };
    }
  },

  // ઓર્ડર સ્ટેટસ અપડેટ કરો
  updateOrderStatus: async (orderId, status) => {
    try {
      const response = await api.post(
        `/kitchen/orders/${orderId}/update-status/`,
        { status },
      );
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: "Network error" };
    }
  },

  // કિચન સ્ટેટ્સ મેળવો
  getKitchenStats: async () => {
    try {
      const response = await api.get("/kitchen/stats/");
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: "Network error" };
    }
  },

  // પેન્ડિંગ ઓર્ડર
  getPendingOrders: async () => {
    try {
      const response = await api.get("/kitchen/orders/pending/");
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: "Network error" };
    }
  },

  // કૂકિંગ ઓર્ડર
  getCookingOrders: async () => {
    try {
      const response = await api.get("/kitchen/orders/cooking/");
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: "Network error" };
    }
  },

  // રેડી ઓર્ડર
  getReadyOrders: async () => {
    try {
      const response = await api.get("/kitchen/orders/ready/");
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: "Network error" };
    }
  },

  // ઓર્ડર હિસ્ટ્રી
  getOrderHistory: async () => {
    try {
      const response = await api.get("/kitchen/orders/history/");
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: "Network error" };
    }
  },

  // ઇન્વેન્ટરી મેળવો
  getInventory: async () => {
    try {
      const response = await api.get("/kitchen/inventory/");
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: "Network error" };
    }
  },

  // ઇન્વેન્ટરી અપડેટ કરો
  updateInventory: async (itemId, quantity, type, notes = "") => {
    try {
      const response = await api.post(
        `/kitchen/inventory/${itemId}/update_stock/`,
        {
          quantity,
          type,
          notes,
        },
      );
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: "Network error" };
    }
  },

  // લો સ્ટોક આઇટમ
  getLowStock: async () => {
    try {
      const response = await api.get("/kitchen/inventory/low-stock/");
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: "Network error" };
    }
  },

  // ઇન્વેન્ટરી ટ્રાન્ઝેક્શન
  getInventoryTransactions: async () => {
    try {
      const response = await api.get("/kitchen/inventory/transactions/");
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: "Network error" };
    }
  },

  // દૈનિક સારાંશ
  getDailySummary: async (date) => {
    try {
      const response = await api.get("/kitchen/daily-summary/", {
        params: { date },
      });
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: "Network error" };
    }
  },
};
