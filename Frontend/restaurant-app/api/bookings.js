import api from "./config";

export const bookingsAPI = {
  // બુકિંગ બનાવો
  createBooking: async (bookingData) => {
    try {
      const response = await api.post("/bookings/bookings/", bookingData);
      return response.data;
    } catch (error) {
      console.error("createBooking error:", error.response?.data || error);
      throw error.response?.data || { message: "Network error" };
    }
  },

  // યુઝરના બધા બુકિંગ મેળવો
  getBookings: async () => {
    try {
      const response = await api.get("/bookings/bookings/");
      return response.data;
    } catch (error) {
      console.error("getBookings error:", error.response?.data || error);
      throw error.response?.data || { message: "Network error" };
    }
  },

  // એક બુકિંગ મેળવો
  getBooking: async (id) => {
    try {
      const response = await api.get(`/bookings/bookings/${id}/`);
      return response.data;
    } catch (error) {
      console.error("getBooking error:", error.response?.data || error);
      throw error.response?.data || { message: "Network error" };
    }
  },

  // બુકિંગ કેન્સલ કરો
  cancelBooking: async (id) => {
    try {
      const response = await api.post(`/bookings/bookings/${id}/cancel/`);
      return response.data;
    } catch (error) {
      console.error("cancelBooking error:", error.response?.data || error);
      throw error.response?.data || { message: "Network error" };
    }
  },

  // ઉપલબ્ધ ટેબલો શોધો
  getAvailableTables: async (date, time, guests) => {
    try {
      const response = await api.get("/bookings/tables/available/", {
        params: { date, time, guests },
      });
      return response.data;
    } catch (error) {
      console.error("getAvailableTables error:", error.response?.data || error);
      throw error.response?.data || { message: "Network error" };
    }
  },
};
