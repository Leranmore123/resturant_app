export const COLORS = {
  primary: "#FF6B6B",
  secondary: "#4ECDC4",
  background: "#FFFFFF",
  surface: "#F7F7F7",
  text: "#2C3E50",
  textLight: "#95A5A6",
  success: "#2ECC71",
  warning: "#F39C12",
  error: "#E74C3C",
  info: "#3498DB",
  white: "#FFFFFF",
  black: "#000000",
  gray: "#BDC3C7",
};

export const SIZES = {
  base: 8,
  small: 12,
  font: 14,
  medium: 16,
  large: 18,
  extraLarge: 24,
  xxLarge: 32,
};

export const FONTS = {
  regular: "System",
  medium: "System",
  bold: "System",
};

export const SHADOWS = {
  light: {
    shadowColor: COLORS.black,
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  medium: {
    shadowColor: COLORS.black,
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.15,
    shadowRadius: 6.27,
    elevation: 10,
  },
};
