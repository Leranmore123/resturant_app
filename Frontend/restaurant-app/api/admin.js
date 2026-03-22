import api from "./config";

export const adminAPI = {
  // ============ DASHBOARD STATS ============
  // Dashboard Stats
  getDashboardStats: async () => {
    try {
      const response = await api.get("/admin/dashboard/stats/");
      return response.data;
    } catch (error) {
      console.error("getDashboardStats error:", error);
      throw error.response?.data || { message: "Network error" };
    }
  },

  // Revenue Chart
  getRevenueChart: async (period = "week") => {
    try {
      const response = await api.get("/admin/dashboard/revenue-chart/", {
        params: { period },
      });
      return response.data;
    } catch (error) {
      console.error("getRevenueChart error:", error);
      throw error.response?.data || { message: "Network error" };
    }
  },

  // Top Items
  getTopItems: async () => {
    try {
      const response = await api.get("/admin/dashboard/top-items/");
      return response.data;
    } catch (error) {
      console.error("getTopItems error:", error);
      throw error.response?.data || { message: "Network error" };
    }
  },

  // Category Stats
  getCategoryStats: async () => {
    try {
      const response = await api.get("/admin/dashboard/category-stats/");
      return response.data;
    } catch (error) {
      console.error("getCategoryStats error:", error);
      throw error.response?.data || { message: "Network error" };
    }
  },

  // Order Stats
  getOrderStats: async () => {
    try {
      const response = await api.get("/admin/dashboard/order-stats/");
      return response.data;
    } catch (error) {
      console.error("getOrderStats error:", error);
      throw error.response?.data || { message: "Network error" };
    }
  },

  // ============ CATEGORY MANAGEMENT ============
  // Get all categories
  getCategories: async () => {
    try {
      const response = await api.get("/categories/", {
        params: { _t: Date.now() }, // Cache busting
      });
      console.log("📡 Categories API response:", response.data);

      // Handle different response formats
      if (Array.isArray(response.data)) {
        return response.data;
      } else if (
        response.data.results &&
        Array.isArray(response.data.results)
      ) {
        return response.data.results;
      }
      return [];
    } catch (error) {
      console.error("❌ getCategories error:", error);
      throw error.response?.data || { message: "Network error" };
    }
  },

  // Create new category
  createCategory: async (categoryData) => {
    try {
      console.log("📝 Creating category:", categoryData);
      const response = await api.post("/categories/", categoryData);
      console.log("✅ Category created:", response.data);
      return response.data;
    } catch (error) {
      console.error("❌ createCategory error:", error.response?.data || error);
      throw error.response?.data || { message: "Network error" };
    }
  },

  // Update category
  updateCategory: async (id, categoryData) => {
    try {
      console.log("✏️ Updating category:", id, categoryData);
      const response = await api.put(`/categories/${id}/`, categoryData);
      console.log("✅ Category updated:", response.data);
      return response.data;
    } catch (error) {
      console.error("❌ updateCategory error:", error.response?.data || error);
      throw error.response?.data || { message: "Network error" };
    }
  },

  // Delete category
  deleteCategory: async (id) => {
    try {
      console.log("🗑️ Deleting category:", id);
      const response = await api.delete(`/categories/${id}/`);
      console.log("✅ Category deleted:", response.data);
      return response.data;
    } catch (error) {
      console.error("❌ deleteCategory error:", error.response?.data || error);
      throw error.response?.data || { message: "Network error" };
    }
  },

  // Get category details with items
  getCategoryDetails: async (id) => {
    try {
      const response = await api.get(`/categories/${id}/`);
      return response.data;
    } catch (error) {
      console.error("getCategoryDetails error:", error);
      throw error.response?.data || { message: "Network error" };
    }
  },

  // ============ MENU MANAGEMENT ============
  // Get all menu items
  getMenuItems: async () => {
    try {
      const response = await api.get("/admin/menu/");
      return response.data;
    } catch (error) {
      console.error("getMenuItems error:", error);
      throw error.response?.data || { message: "Network error" };
    }
  },

  // Create new menu item
  createMenuItem: async (itemData) => {
    try {
      console.log("📝 Creating menu item:", itemData);

      if (itemData instanceof FormData) {
        const config = {
          headers: { "Content-Type": "multipart/form-data" },
        };
        const response = await api.post("/admin/menu/", itemData, config);
        return response.data;
      }

      const response = await api.post("/admin/menu/", itemData);
      return response.data;
    } catch (error) {
      console.error("❌ createMenuItem error:", error.response?.data || error);
      throw error.response?.data || { message: "Network error" };
    }
  },

  // Update menu item
  updateMenuItem: async (itemId, itemData) => {
    try {
      console.log("✏️ Updating menu item:", itemId, itemData);

      const config = {};
      if (itemData instanceof FormData) {
        config.headers = { "Content-Type": "multipart/form-data" };
      }

      const response = await api.put(
        `/admin/menu/${itemId}/`,
        itemData,
        config,
      );
      return response.data;
    } catch (error) {
      console.error("❌ updateMenuItem error:", error.response?.data || error);
      throw error.response?.data || { message: "Network error" };
    }
  },

  // Delete menu item
  deleteMenuItem: async (itemId) => {
    try {
      const response = await api.delete(`/admin/menu/${itemId}/`);
      return response.data;
    } catch (error) {
      console.error("deleteMenuItem error:", error.response?.data || error);
      throw error.response?.data || { message: "Network error" };
    }
  },

  // ============ TABLE MANAGEMENT ============
  // Get all tables
  getTables: async () => {
    try {
      const response = await api.get("/admin/tables/");
      return response.data;
    } catch (error) {
      console.error("getTables error:", error);
      throw error.response?.data || { message: "Network error" };
    }
  },

  // Create new table
  createTable: async (tableData) => {
    try {
      const response = await api.post("/admin/tables/", tableData);
      return response.data;
    } catch (error) {
      console.error("createTable error:", error);
      throw error.response?.data || { message: "Network error" };
    }
  },

  // Update table
  updateTable: async (tableId, tableData) => {
    try {
      const response = await api.put(`/admin/tables/${tableId}/`, tableData);
      return response.data;
    } catch (error) {
      console.error("updateTable error:", error);
      throw error.response?.data || { message: "Network error" };
    }
  },

  // Delete table
  deleteTable: async (tableId) => {
    try {
      const response = await api.delete(`/admin/tables/${tableId}/`);
      return response.data;
    } catch (error) {
      console.error("deleteTable error:", error);
      throw error.response?.data || { message: "Network error" };
    }
  },

  // Update table status
  updateTableStatus: async (tableId, status) => {
    try {
      const response = await api.post(
        `/admin/tables/${tableId}/update-status/`,
        {
          status,
        },
      );
      return response.data;
    } catch (error) {
      console.error("updateTableStatus error:", error);
      throw error.response?.data || { message: "Network error" };
    }
  },

  // Reset table
  resetTable: async (tableId) => {
    try {
      const response = await api.post(`/admin/tables/${tableId}/reset/`);
      return response.data;
    } catch (error) {
      console.error("resetTable error:", error);
      throw error.response?.data || { message: "Network error" };
    }
  },

  // ============ INVENTORY MANAGEMENT ============
  // Get inventory
  getInventory: async () => {
    try {
      const response = await api.get("/admin/inventory/");
      return response.data;
    } catch (error) {
      console.error("getInventory error:", error);
      throw error.response?.data || { message: "Network error" };
    }
  },

  // Update inventory stock
  updateInventory: async (itemId, quantity, type, notes = "") => {
    try {
      const response = await api.post(`/admin/inventory/${itemId}/update/`, {
        quantity,
        type,
        notes,
      });
      return response.data;
    } catch (error) {
      console.error("updateInventory error:", error);
      throw error.response?.data || { message: "Network error" };
    }
  },

  // Get low stock items
  getLowStock: async () => {
    try {
      const response = await api.get("/admin/inventory/low-stock/");
      return response.data;
    } catch (error) {
      console.error("getLowStock error:", error);
      throw error.response?.data || { message: "Network error" };
    }
  },

  // ============ ORDERS ============
  // Get all orders
  getAllOrders: async () => {
    try {
      const response = await api.get("/admin/orders/");
      return response.data;
    } catch (error) {
      console.error("getAllOrders error:", error);
      throw error.response?.data || { message: "Network error" };
    }
  },

  // Get order details
  getOrderDetail: async (orderId, orderType) => {
    try {
      const response = await api.get(`/admin/orders/${orderType}/${orderId}/`);
      return response.data;
    } catch (error) {
      console.error("getOrderDetail error:", error);
      throw error.response?.data || { message: "Network error" };
    }
  },

  // Update order status
  updateOrderStatus: async (orderId, orderType, status) => {
    try {
      const response = await api.post(
        `/admin/orders/${orderType}/${orderId}/update-status/`,
        {
          status,
        },
      );
      return response.data;
    } catch (error) {
      console.error("updateOrderStatus error:", error);
      throw error.response?.data || { message: "Network error" };
    }
  },

  // ============ USER MANAGEMENT ============
  // Get all users
  getUsers: async () => {
    try {
      const response = await api.get("/admin/users/");
      return response.data;
    } catch (error) {
      console.error("getUsers error:", error);
      throw error.response?.data || { message: "Network error" };
    }
  },

  // Update user role
  updateUserRole: async (userId, role) => {
    try {
      const response = await api.put(`/admin/users/${userId}/update-role/`, {
        role,
      });
      return response.data;
    } catch (error) {
      console.error("updateUserRole error:", error);
      throw error.response?.data || { message: "Network error" };
    }
  },

  // Get user details
  getUserDetails: async (userId) => {
    try {
      const response = await api.get(`/admin/users/${userId}/`);
      return response.data;
    } catch (error) {
      console.error("getUserDetails error:", error);
      throw error.response?.data || { message: "Network error" };
    }
  },

  // Delete user
  deleteUser: async (userId) => {
    try {
      const response = await api.delete(`/admin/users/${userId}/`);
      return response.data;
    } catch (error) {
      console.error("deleteUser error:", error);
      throw error.response?.data || { message: "Network error" };
    }
  },

  // ============ ADMIN ACTIVITIES ============
  // Get admin activities
  getAdminActivities: async () => {
    try {
      const response = await api.get("/admin/activities/");
      return response.data;
    } catch (error) {
      console.error("getAdminActivities error:", error);
      throw error.response?.data || { message: "Network error" };
    }
  },

  // Log admin activity
  logActivity: async (action, details) => {
    try {
      const response = await api.post("/admin/activities/log/", {
        action,
        details,
      });
      return response.data;
    } catch (error) {
      console.error("logActivity error:", error);
      // Don't throw - just log error
    }
  },

  // ============ REPORTS ============
  // Get sales report
  getSalesReport: async (startDate, endDate) => {
    try {
      const response = await api.get("/admin/reports/sales/", {
        params: { start_date: startDate, end_date: endDate },
      });
      return response.data;
    } catch (error) {
      console.error("getSalesReport error:", error);
      throw error.response?.data || { message: "Network error" };
    }
  },

  // Get category sales report
  getCategorySalesReport: async (startDate, endDate) => {
    try {
      const response = await api.get("/admin/reports/category-sales/", {
        params: { start_date: startDate, end_date: endDate },
      });
      return response.data;
    } catch (error) {
      console.error("getCategorySalesReport error:", error);
      throw error.response?.data || { message: "Network error" };
    }
  },

  // ============ SETTINGS ============
  // Get restaurant settings
  getRestaurantSettings: async () => {
    try {
      const response = await api.get("/admin/settings/");
      return response.data;
    } catch (error) {
      console.error("getRestaurantSettings error:", error);
      throw error.response?.data || { message: "Network error" };
    }
  },

  // Update restaurant settings
  updateRestaurantSettings: async (settings) => {
    try {
      const response = await api.put("/admin/settings/", settings);
      return response.data;
    } catch (error) {
      console.error("updateRestaurantSettings error:", error);
      throw error.response?.data || { message: "Network error" };
    }
  },

  // ============ NOTIFICATIONS ============
  // Send notification to all customers
  sendNotification: async (title, message, role = "all") => {
    try {
      const response = await api.post("/admin/notifications/send/", {
        title,
        message,
        role,
      });
      return response.data;
    } catch (error) {
      console.error("sendNotification error:", error);
      throw error.response?.data || { message: "Network error" };
    }
  },

  // Get notifications history
  getNotificationHistory: async () => {
    try {
      const response = await api.get("/admin/notifications/history/");
      return response.data;
    } catch (error) {
      console.error("getNotificationHistory error:", error);
      throw error.response?.data || { message: "Network error" };
    }
  },
};

export default adminAPI;
