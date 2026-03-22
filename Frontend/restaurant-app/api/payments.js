import api from "./config";

export const paymentsAPI = {
  // Razorpay Key ID મેળવો
  getRazorpayKey: async () => {
    try {
      const response = await api.get("/payments/razorpay/key/");
      return response.data;
    } catch (error) {
      console.error("getRazorpayKey error:", error.response?.data || error);
      return { key_id: null };
    }
  },

  // Razorpay Order બનાવો
  createRazorpayOrder: async (amount, currency = "INR") => {
    try {
      const response = await api.post("/payments/razorpay/create-order/", {
        amount,
        currency,
      });
      return response.data;
    } catch (error) {
      console.error(
        "createRazorpayOrder error:",
        error.response?.data || error,
      );
      throw error.response?.data || { message: "Network error" };
    }
  },

  // પેમેન્ટ વેરિફાય કરો
  verifyPayment: async (paymentData) => {
    try {
      const response = await api.post(
        "/payments/razorpay/verify/",
        paymentData,
      );
      return response.data;
    } catch (error) {
      console.error("verifyPayment error:", error.response?.data || error);
      throw error.response?.data || { message: "Network error" };
    }
  },
};
