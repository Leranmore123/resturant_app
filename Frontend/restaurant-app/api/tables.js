import api from "./config";

export const tablesAPI = {
  // Get all tables
  getTables: async () => {
    try {
      const response = await api.get("/tables/tables/");
      console.log("Tables API response:", response.data);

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
        console.warn("Tables data is not an array:", response.data);
        return []; // ખાલી array return કરો
      }
    } catch (error) {
      console.error("getTables error:", error);
      return []; // Error આવે તો ખાલી array return કરો
    }
  },

  // Get single table
  getTable: async (id) => {
    try {
      const response = await api.get(`/tables/tables/${id}/`);
      return response.data;
    } catch (error) {
      console.error("getTable error:", error);
      throw error.response?.data || { message: "Network error" };
    }
  },

  // Create table order
  createTableOrder: async (tableId, orderData) => {
    try {
      console.log("Creating order for table:", tableId);
      console.log("Order data:", orderData);

      const response = await api.post(
        `/tables/tables/${tableId}/create_order/`,
        orderData,
      );
      console.log("Create order response:", response.data);
      return response.data;
    } catch (error) {
      console.error("createTableOrder error:", error.response?.data || error);
      throw error.response?.data || { message: "Network error" };
    }
  },

  // Get table orders
  getTableOrders: async (tableId) => {
    try {
      const response = await api.get(`/tables/tables/${tableId}/orders/`);
      return Array.isArray(response.data) ? response.data : [];
    } catch (error) {
      console.error("getTableOrders error:", error);
      return [];
    }
  },

  // Get active order for table
  getActiveOrder: async (tableId) => {
    try {
      const response = await api.get(`/tables/tables/${tableId}/active-order/`);
      console.log("Active order API response:", response.data);
      return response.data;
    } catch (error) {
      console.error("getActiveOrder error:", error.response?.data || error);
      return null;
    }
  },

  // Update table status
  updateTableStatus: async (tableId, status) => {
    try {
      const response = await api.post(
        `/tables/tables/${tableId}/update-status/`,
        { status },
      );
      return response.data;
    } catch (error) {
      console.error("updateTableStatus error:", error);
      throw error.response?.data || { message: "Network error" };
    }
  },

  // Scan QR code
  scanQR: async (qrData) => {
    try {
      const response = await api.post("/tables/scan-qr/", { qr_data: qrData });
      return response.data;
    } catch (error) {
      console.error("scanQR error:", error);
      throw error.response?.data || { message: "Network error" };
    }
  },
};
