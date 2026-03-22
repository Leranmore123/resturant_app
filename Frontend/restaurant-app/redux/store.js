import { configureStore } from "@reduxjs/toolkit";
import authReducer from "./slices/authSlice";
import cartReducer from "./slices/cartSlice";
import menuReducer from "./slices/menuSlice";
import orderReducer from "./slices/orderSlice";

// રીડક્સ સ્ટોર બનાવો
export const store = configureStore({
  reducer: {
    auth: authReducer, // ઓથેન્ટિકેશન
    cart: cartReducer, // કાર્ટ
    menu: menuReducer, // મેનુ
    orders: orderReducer, // ઓર્ડર્સ
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: false,
    }),
});
