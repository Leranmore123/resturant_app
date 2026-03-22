import React, { createContext, useState, useContext } from "react";
import { COLORS } from "../constants/theme";

const ThemeContext = createContext();

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error("useTheme must be used within ThemeProvider");
  }
  return context;
};

export const ThemeProvider = ({ children }) => {
  const [isDarkMode, setIsDarkMode] = useState(false);

  const colors = isDarkMode
    ? {
        ...COLORS,
        background: "#121212",
      }
    : COLORS;

  const toggleTheme = () => setIsDarkMode(!isDarkMode);

  const value = {
    isDarkMode,
    colors,
    toggleTheme,
  };

  return (
    <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
  );
};
