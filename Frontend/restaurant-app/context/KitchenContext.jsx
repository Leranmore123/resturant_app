import React, { createContext, useState, useContext, useEffect } from "react";
import { kitchenAPI } from "../api/kitchen";
import { useAuth } from "./AuthContext";

const KitchenContext = createContext();

export const useKitchen = () => {
  const context = useContext(KitchenContext);
  if (!context) {
    throw new Error("useKitchen must be used within KitchenProvider");
  }
  return context;
};

export const KitchenProvider = ({ children }) => {
  const { isAuthenticated, user } = useAuth();
  const [orders, setOrders] = useState([]);
  const [stats, setStats] = useState({
    pending: 0,
    cooking: 0,
    ready: 0,
    totalToday: 0,
  });
  const [inventory, setInventory] = useState([]);
  const [lowStock, setLowStock] = useState([]);
  const [loading, setLoading] = useState(false);
  const [notifications, setNotifications] = useState([]);

  // કિચન ઓર્ડર લોડ કરો
  const loadOrders = async () => {
    if (!isAuthenticated) return;

    try {
      const data = await kitchenAPI.getKitchenOrders();
      setOrders(data);

      // સ્ટેટ્સ ગણો
      const pending = data.filter((o) => o.order_status === "pending").length;
      const cooking = data.filter((o) => o.order_status === "cooking").length;
      const ready = data.filter((o) => o.order_status === "ready").length;

      setStats((prev) => ({
        ...prev,
        pending,
        cooking,
        ready,
      }));

      // નવા ઓર્ડર માટે નોટિફિકેશન
      const newOrders = data.filter((o) => o.order_status === "pending");
      if (newOrders.length > 0) {
        addNotification({
          type: "new_order",
          message: `${newOrders.length} new order(s) received`,
          timestamp: new Date().toISOString(),
        });
      }
    } catch (error) {
      console.error("Error loading kitchen orders:", error);
    }
  };

  // ઓર્ડર સ્ટેટસ અપડેટ કરો
  const updateOrderStatus = async (orderId, status) => {
    try {
      const result = await kitchenAPI.updateOrderStatus(orderId, status);
      if (result.success) {
        // લોકલ સ્ટેટ અપડેટ કરો
        setOrders((prev) =>
          prev.map((order) =>
            order.id === orderId ? { ...order, order_status: status } : order,
          ),
        );

        // નોટિફિકેશન ઉમેરો
        addNotification({
          type: "status_update",
          message: `Order #${orderId} is now ${status}`,
          orderId,
          timestamp: new Date().toISOString(),
        });

        // સ્ટેટ્સ રિફ્રેશ કરો
        await loadOrders();
      }
      return result;
    } catch (error) {
      console.error("Error updating order status:", error);
      return { success: false, error: error.message };
    }
  };

  // ઇન્વેન્ટરી લોડ કરો
  const loadInventory = async () => {
    try {
      const data = await kitchenAPI.getInventory();
      setInventory(data);

      // લો સ્ટોક ફિલ્ટર કરો
      const low = data.filter((item) => item.is_low);
      setLowStock(low);

      if (low.length > 0) {
        addNotification({
          type: "inventory_alert",
          message: `${low.length} item(s) low on stock`,
          timestamp: new Date().toISOString(),
        });
      }
    } catch (error) {
      console.error("Error loading inventory:", error);
    }
  };

  // ઇન્વેન્ટરી અપડેટ કરો
  const updateInventory = async (itemId, quantity, type, notes = "") => {
    try {
      const result = await kitchenAPI.updateInventory(
        itemId,
        quantity,
        type,
        notes,
      );
      if (result.success) {
        // ઇન્વેન્ટરી રિફ્રેશ કરો
        await loadInventory();
      }
      return result;
    } catch (error) {
      console.error("Error updating inventory:", error);
      return { success: false, error: error.message };
    }
  };

  // નોટિફિકેશન ઉમેરો
  const addNotification = (notification) => {
    setNotifications((prev) => [notification, ...prev].slice(0, 50)); // છેલ્લા 50 નોટિફિકેશન
  };

  // નોટિફિકેશન ક્લિયર કરો
  const clearNotifications = () => {
    setNotifications([]);
  };

  // ઓટો રિફ્રેશ
  useEffect(() => {
    if (!isAuthenticated) return;

    loadOrders();
    loadInventory();

    // દર 30 સેકન્ડે રિફ્રેશ
    const interval = setInterval(() => {
      loadOrders();
      loadInventory();
    }, 30000);

    return () => clearInterval(interval);
  }, [isAuthenticated]);

  // ટોટલ ટુડે અપડેટ કરો
  useEffect(() => {
    const today = new Date().toISOString().split("T")[0];
    const todayOrders = orders.filter((o) => o.created_at?.startsWith(today));
    setStats((prev) => ({ ...prev, totalToday: todayOrders.length }));
  }, [orders]);

  const value = {
    orders,
    stats,
    inventory,
    lowStock,
    loading,
    notifications,
    loadOrders,
    updateOrderStatus,
    loadInventory,
    updateInventory,
    clearNotifications,
  };

  return (
    <KitchenContext.Provider value={value}>{children}</KitchenContext.Provider>
  );
};
