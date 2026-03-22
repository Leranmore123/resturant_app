import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  items: [],
  restaurantInfo: null,
  specialInstructions: "",
};

const cartSlice = createSlice({
  name: "cart",
  initialState,
  reducers: {
    addToCart: (state, action) => {
      const { item, quantity = 1, options = {} } = action.payload;
      const existingItem = state.items.find(
        (i) =>
          i.id === item.id &&
          JSON.stringify(i.options) === JSON.stringify(options),
      );

      if (existingItem) {
        existingItem.quantity += quantity;
      } else {
        state.items.push({ ...item, quantity, options });
      }
    },
    removeFromCart: (state, action) => {
      const { itemId, options } = action.payload;
      state.items = state.items.filter(
        (item) =>
          !(
            item.id === itemId &&
            JSON.stringify(item.options) === JSON.stringify(options)
          ),
      );
    },
    clearCart: (state) => {
      state.items = [];
      state.specialInstructions = "";
    },
  },
});

export const { addToCart, removeFromCart, clearCart } = cartSlice.actions;
export default cartSlice.reducer;
