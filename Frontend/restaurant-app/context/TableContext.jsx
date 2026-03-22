import React, { createContext, useState, useContext, useEffect } from "react";
import { tablesAPI } from "../api/tables";
import { useAuth } from "./AuthContext";

const TableContext = createContext();

export const useTable = () => {
  const context = useContext(TableContext);
  if (!context) {
    throw new Error("useTable must be used within TableProvider");
  }
  return context;
};

export const TableProvider = ({ children }) => {
  const { isAuthenticated } = useAuth();
  const [tables, setTables] = useState([]);
  const [currentTable, setCurrentTable] = useState(null);
  const [loading, setLoading] = useState(false);
  const [tableStats, setTableStats] = useState({
    total: 0,
    available: 0,
    occupied: 0,
    reserved: 0,
    cleaning: 0,
  });

  // બધા ટેબલ લોડ કરો
  const loadTables = async () => {
    if (!isAuthenticated) return;

    setLoading(true);
    try {
      const data = await tablesAPI.getTables();
      setTables(data);
      calculateStats(data);
    } catch (error) {
      console.error("Error loading tables:", error);
    } finally {
      setLoading(false);
    }
  };

  // સ્ટેટ્સ ગણો
  const calculateStats = (tableData) => {
    const stats = {
      total: tableData.length,
      available: tableData.filter((t) => t.status === "available").length,
      occupied: tableData.filter((t) => t.status === "occupied").length,
      reserved: tableData.filter((t) => t.status === "reserved").length,
      cleaning: tableData.filter((t) => t.status === "cleaning").length,
    };
    setTableStats(stats);
  };

  // એક ટેબલ લોડ કરો
  const loadTable = async (tableId) => {
    try {
      const data = await tablesAPI.getTable(tableId);
      setCurrentTable(data);
      return data;
    } catch (error) {
      console.error("Error loading table:", error);
      return null;
    }
  };

  // ટેબલ સ્ટેટસ અપડેટ કરો
  const updateTableStatus = async (tableId, status) => {
    try {
      const result = await tablesAPI.updateTableStatus(tableId, status);
      if (result.success) {
        // ટેબલ લિસ્ટ અપડેટ કરો
        setTables((prev) =>
          prev.map((table) =>
            table.id === tableId ? { ...table, status } : table,
          ),
        );
        calculateStats(
          tables.map((t) => (t.id === tableId ? { ...t, status } : t)),
        );
      }
      return result;
    } catch (error) {
      console.error("Error updating table status:", error);
      return { success: false, error: error.message };
    }
  };

  // QR સ્કેન કરો
  const scanQR = async (qrData) => {
    try {
      const result = await tablesAPI.scanQR(qrData);
      if (result.success) {
        setCurrentTable(result);
      }
      return result;
    } catch (error) {
      console.error("Error scanning QR:", error);
      return { success: false, error: error.message };
    }
  };

  // ક્લીનઅપ
  const clearCurrentTable = () => {
    setCurrentTable(null);
  };

  useEffect(() => {
    if (isAuthenticated) {
      loadTables();
    }
  }, [isAuthenticated]);

  const value = {
    tables,
    currentTable,
    loading,
    tableStats,
    loadTables,
    loadTable,
    updateTableStatus,
    scanQR,
    clearCurrentTable,
  };

  return (
    <TableContext.Provider value={value}>{children}</TableContext.Provider>
  );
};
