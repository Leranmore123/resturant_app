import React, { createContext, useState, useContext, useEffect } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { authAPI } from "../api/auth";
import { router } from "expo-router";

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within AuthProvider");
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  useEffect(() => {
    loadUser();
  }, []);

  const loadUser = async () => {
    try {
      const token = await AsyncStorage.getItem("access_token");
      const userData = await AsyncStorage.getItem("user");

      if (token && userData) {
        const parsedUser = JSON.parse(userData);
        setUser(parsedUser);
        setIsAuthenticated(true);
      }
    } catch (error) {
      console.error("Error loading user:", error);
    } finally {
      setIsLoading(false);
    }
  };

  // રોલ પ્રમાણે રીડાયરેક્ટ
  const redirectBasedOnRole = (role) => {
    switch (role) {
      case "admin":
        router.replace("/admin");
        break;
      case "kitchen":
        router.replace("/kitchen/dashboard");
        break;
      case "waiter":
        router.replace("/waiter/tables");
        break;
      default:
        router.replace("/(tabs)");
    }
  };

  const login = async (credentials) => {
    try {
      const response = await authAPI.login(credentials);

      if (response.success) {
        setUser(response.user);
        setIsAuthenticated(true);
        await AsyncStorage.setItem("user", JSON.stringify(response.user));

        // રોલ પ્રમાણે રીડાયરેક્ટ
        redirectBasedOnRole(response.user.role);

        return { success: true };
      }
      return { success: false, error: response.message };
    } catch (error) {
      let errorMessage = "Login failed";
      if (error.errors) {
        // ફીલ્ડ-વાઇઝ એરર હોય તો
        errorMessage = Object.values(error.errors).flat().join("\n");
      } else if (error.message) {
        errorMessage = error.message;
      }
      return { success: false, error: errorMessage };
    }
  };

  const register = async (userData) => {
    try {
      const response = await authAPI.register(userData);

      if (response.success) {
        setUser(response.user);
        setIsAuthenticated(true);
        await AsyncStorage.setItem("user", JSON.stringify(response.user));

        // કસ્ટમર તરીકે હોમ પેજ પર જાઓ
        router.replace("/(tabs)");

        return { success: true };
      }
      return { success: false, error: response.message };
    } catch (error) {
      let errorMessage = "Registration failed";
      if (error.errors) {
        // ફીલ્ડ-વાઇઝ એરર હોય તો
        const errorList = [];
        Object.keys(error.errors).forEach((key) => {
          errorList.push(`${key}: ${error.errors[key].join(", ")}`);
        });
        errorMessage = errorList.join("\n");
      } else if (error.message) {
        errorMessage = error.message;
      }
      return { success: false, error: errorMessage };
    }
  };

  const logout = async () => {
    try {
      await authAPI.logout();
    } catch (error) {
      console.error("Logout error:", error);
    } finally {
      setUser(null);
      setIsAuthenticated(false);
      await AsyncStorage.multiRemove(["access_token", "refresh_token", "user"]);
      router.replace("/login");
    }
  };

  const updateProfile = async (profileData) => {
    try {
      const response = await authAPI.updateProfile(profileData);
      if (response.success) {
        setUser(response.user);
        await AsyncStorage.setItem("user", JSON.stringify(response.user));
        return { success: true };
      }
      return { success: false, error: response.message };
    } catch (error) {
      return { success: false, error: error.message || "Update failed" };
    }
  };

  const value = {
    user,
    isLoading,
    isAuthenticated,
    login,
    register,
    logout,
    updateProfile,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
