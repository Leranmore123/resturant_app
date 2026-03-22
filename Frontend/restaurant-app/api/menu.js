import api from "./config";

export const menuAPI = {
  // Get Home Data
  getHomeData: async () => {
    try {
      const response = await api.get("/home/", {
        params: { _t: Date.now() }, // Cache busting
      });
      console.log("Home API response:", response.data);

      return {
        categories: Array.isArray(response.data.categories)
          ? response.data.categories
          : [],
        featured: Array.isArray(response.data.featured)
          ? response.data.featured
          : [],
        offers: Array.isArray(response.data.offers) ? response.data.offers : [],
      };
    } catch (error) {
      console.error("getHomeData error:", error);
      return { categories: [], featured: [], offers: [] };
    }
  },

  // Get All Categories - with cache busting
  getCategories: async () => {
    try {
      // 🔥 IMPORTANT: Add timestamp to prevent caching
      const response = await api.get("/categories/", {
        params: { _t: Date.now() },
      });
      console.log("📡 Categories API response:", response.data);

      // Categories may be paginated or direct array
      if (Array.isArray(response.data)) {
        console.log(`✅ Categories loaded (array): ${response.data.length}`);
        return response.data;
      } else if (
        response.data.results &&
        Array.isArray(response.data.results)
      ) {
        console.log(
          `✅ Categories loaded (paginated): ${response.data.results.length}`,
        );
        return response.data.results;
      }
      return [];
    } catch (error) {
      console.error("❌ getCategories error:", error);
      return [];
    }
  },

  // Get Menu Items - with cache busting
  getMenuItems: async (params = {}) => {
    try {
      console.log(
        "📡 getMenuItems called with params:",
        JSON.stringify(params, null, 2),
      );

      // Clean params - remove undefined/null/empty values
      const cleanParams = {};
      Object.keys(params).forEach((key) => {
        if (
          params[key] !== undefined &&
          params[key] !== null &&
          params[key] !== ""
        ) {
          cleanParams[key] = params[key];
        }
      });

      // 🔥 IMPORTANT: Add timestamp to prevent caching
      cleanParams._t = Date.now();

      const response = await api.get("/menu-items/", { params: cleanParams });
      console.log("✅ API Response status:", response.status);

      // CRITICAL FIX: Handle paginated response
      if (
        response.data &&
        response.data.results &&
        Array.isArray(response.data.results)
      ) {
        console.log(
          `✅ Items from results array: ${response.data.results.length}`,
        );
        console.log(`   Total count: ${response.data.count}`);
        return response.data.results;
      }
      // Handle direct array response
      else if (Array.isArray(response.data)) {
        console.log(`✅ Items from direct array: ${response.data.length}`);
        return response.data;
      } else {
        console.warn("⚠️ Unexpected response format:", response.data);
        return [];
      }
    } catch (error) {
      console.error(
        "❌ getMenuItems error:",
        error.response?.data || error.message,
      );
      return [];
    }
  },

  // Get Single Menu Item
  getMenuItem: async (id) => {
    try {
      const response = await api.get(`/menu-items/${id}/`, {
        params: { _t: Date.now() },
      });
      return response.data || null;
    } catch (error) {
      console.error("getMenuItem error:", error);
      return null;
    }
  },

  // Get Featured Items
  getFeaturedItems: async () => {
    try {
      const response = await api.get("/featured/", {
        params: { _t: Date.now() },
      });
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
      console.error("getFeaturedItems error:", error);
      return [];
    }
  },

  // Get Offers
  getOffers: async () => {
    try {
      const response = await api.get("/offers/", {
        params: { _t: Date.now() },
      });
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
      console.error("getOffers error:", error);
      return [];
    }
  },

  // Search Menu
  searchMenu: async (query) => {
    try {
      const response = await api.get("/search/", {
        params: { q: query, _t: Date.now() },
      });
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
      console.error("searchMenu error:", error);
      return [];
    }
  },

  // Get Reviews
  getReviews: async (menuItemId) => {
    try {
      const response = await api.get(`/menu-items/${menuItemId}/reviews/`, {
        params: { _t: Date.now() },
      });
      return response.data || { reviews: [], stats: {} };
    } catch (error) {
      console.error("getReviews error:", error);
      return { reviews: [], stats: {} };
    }
  },

  // Add Review
  addReview: async (menuItemId, reviewData) => {
    try {
      const response = await api.post(
        `/menu-items/${menuItemId}/reviews/`,
        reviewData,
      );
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: "Network error" };
    }
  },
};
