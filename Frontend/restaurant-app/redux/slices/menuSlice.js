import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  categories: [],
  items: [],
  featuredItems: [],
  selectedCategory: "all",
  filters: {
    vegetarian: false,
    spicy: false,
    priceRange: [0, 100],
  },
  searchQuery: "",
  loading: false,
  error: null,
};

const menuSlice = createSlice({
  name: "menu",
  initialState,
  reducers: {
    fetchMenuStart: (state) => {
      state.loading = true;
      state.error = null;
    },
    fetchMenuSuccess: (state, action) => {
      state.loading = false;
      state.categories = action.payload.categories || [];
      state.items = action.payload.items || [];
      state.featuredItems = action.payload.featuredItems || [];
    },
    fetchMenuFailure: (state, action) => {
      state.loading = false;
      state.error = action.payload;
    },
    setSelectedCategory: (state, action) => {
      state.selectedCategory = action.payload;
    },
    setFilters: (state, action) => {
      state.filters = { ...state.filters, ...action.payload };
    },
    setSearchQuery: (state, action) => {
      state.searchQuery = action.payload;
    },
    clearFilters: (state) => {
      state.filters = initialState.filters;
      state.selectedCategory = "all";
      state.searchQuery = "";
    },
  },
});

export const {
  fetchMenuStart,
  fetchMenuSuccess,
  fetchMenuFailure,
  setSelectedCategory,
  setFilters,
  setSearchQuery,
  clearFilters,
} = menuSlice.actions;

export default menuSlice.reducer;
