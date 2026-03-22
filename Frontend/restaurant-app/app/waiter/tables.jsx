import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  RefreshControl,
  Alert,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Icon from "react-native-vector-icons/MaterialCommunityIcons";
import { COLORS, SIZES, FONTS, SHADOWS } from "../../constants/theme";
import { useRouter } from "expo-router";
import { tablesAPI } from "../../api/tables";
import { useAuth } from "../../context/AuthContext";

export default function WaiterTablesScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const [tables, setTables] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    loadTables();
  }, []);

  const loadTables = async () => {
    try {
      const data = await tablesAPI.getTables();
      // ખાતરી કરો કે data array છે
      if (Array.isArray(data)) {
        setTables(data);
      } else if (data.results && Array.isArray(data.results)) {
        setTables(data.results);
      } else {
        setTables([]);
      }
    } catch (error) {
      Alert.alert("Error", "Failed to load tables");
      setTables([]);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    loadTables();
  };

  const getStatusColor = (status) => {
    switch (status) {
      case "available":
        return COLORS.success;
      case "occupied":
        return COLORS.warning;
      case "reserved":
        return COLORS.info;
      case "cleaning":
        return COLORS.secondary;
      default:
        return COLORS.gray;
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case "available":
        return "check-circle";
      case "occupied":
        return "account";
      case "reserved":
        return "calendar-clock";
      case "cleaning":
        return "broom";
      default:
        return "help-circle";
    }
  };

  const handleTablePress = (table) => {
    if (table.status === "cleaning") {
      Alert.alert(
        "Table Cleaning",
        "This table is being cleaned. Please wait.",
      );
      return;
    }

    router.push({
      pathname: "/waiter/table-menu",
      params: {
        tableId: table.id,
        tableNumber: table.table_number,
        tableStatus: table.status,
      },
    });
  };

  const availableTables = Array.isArray(tables)
    ? tables.filter((t) => t.status === "available").length
    : 0;
  const occupiedTables = Array.isArray(tables)
    ? tables.filter((t) => t.status === "occupied").length
    : 0;
  const reservedTables = Array.isArray(tables)
    ? tables.filter((t) => t.status === "reserved").length
    : 0;

  const renderTableItem = ({ item }) => (
    <TouchableOpacity
      style={[styles.tableCard, SHADOWS.light]}
      onPress={() => handleTablePress(item)}
      disabled={item.status === "cleaning"}
    >
      <View style={styles.tableHeader}>
        <Text style={styles.tableNumber}>Table {item.table_number}</Text>
        <View
          style={[
            styles.statusBadge,
            { backgroundColor: getStatusColor(item.status) + "20" },
          ]}
        >
          <Icon
            name={getStatusIcon(item.status)}
            size={14}
            color={getStatusColor(item.status)}
          />
          <Text
            style={[styles.statusText, { color: getStatusColor(item.status) }]}
          >
            {item.status.toUpperCase()}
          </Text>
        </View>
      </View>

      <View style={styles.tableDetails}>
        <View style={styles.detailRow}>
          <Icon name="account-group" size={16} color={COLORS.primary} />
          <Text style={styles.detailText}>
            Capacity: {item.capacity} persons
          </Text>
        </View>
        <View style={styles.detailRow}>
          <Icon name="map-marker" size={16} color={COLORS.primary} />
          <Text style={styles.detailText}>Location: {item.location}</Text>
        </View>
      </View>

      {item.status === "occupied" && (
        <View style={styles.activeOrder}>
          <Icon name="food" size={14} color={COLORS.primary} />
          <Text style={styles.activeOrderText}>Active Order</Text>
        </View>
      )}
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container}>
      {/* Header with Daily Orders Button */}
      <View style={styles.header}>
        <View>
          <Text style={styles.greeting}>
            Hello, {user?.first_name || "Waiter"}! 👋
          </Text>
          <Text style={styles.subGreeting}>Select a table to take order</Text>
        </View>
        <View style={styles.headerRight}>
          {/* Daily Orders Button */}
          <TouchableOpacity
            onPress={() => router.push("/waiter/daily-orders")}
            style={styles.iconButton}
          >
            <Icon name="calendar-today" size={24} color={COLORS.primary} />
          </TouchableOpacity>
          {/* Refresh Button */}
          <TouchableOpacity onPress={onRefresh} style={styles.iconButton}>
            <Icon name="refresh" size={24} color={COLORS.primary} />
          </TouchableOpacity>
        </View>
      </View>

      {/* Stats */}
      <View style={styles.statsContainer}>
        <View
          style={[styles.statCard, { backgroundColor: COLORS.success + "10" }]}
        >
          <Text style={styles.statNumber}>{availableTables}</Text>
          <Text style={styles.statLabel}>Available</Text>
        </View>
        <View
          style={[styles.statCard, { backgroundColor: COLORS.warning + "10" }]}
        >
          <Text style={styles.statNumber}>{occupiedTables}</Text>
          <Text style={styles.statLabel}>Occupied</Text>
        </View>
        <View
          style={[styles.statCard, { backgroundColor: COLORS.info + "10" }]}
        >
          <Text style={styles.statNumber}>{reservedTables}</Text>
          <Text style={styles.statLabel}>Reserved</Text>
        </View>
      </View>

      {/* Tables Grid */}
      <FlatList
        data={tables}
        renderItem={renderTableItem}
        keyExtractor={(item) => item.id?.toString() || Math.random().toString()}
        numColumns={2}
        columnWrapperStyle={styles.columnWrapper}
        contentContainerStyle={styles.listContent}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Icon name="table-off" size={64} color={COLORS.gray} />
            <Text style={styles.emptyText}>No tables available</Text>
          </View>
        }
      />

      {/* Quick Actions */}
      <View style={styles.footer}>
        <TouchableOpacity
          style={[styles.scanButton, SHADOWS.medium]}
          onPress={() => router.push("/scan-table")}
        >
          <Icon name="qrcode-scan" size={20} color={COLORS.white} />
          <Text style={styles.scanButtonText}>Scan QR Code</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: SIZES.medium,
    paddingVertical: SIZES.base,
  },
  headerRight: {
    flexDirection: "row",
    alignItems: "center",
    gap: SIZES.small,
  },
  iconButton: {
    padding: 8,
  },
  greeting: {
    fontSize: SIZES.large,
    fontFamily: FONTS.bold,
    color: COLORS.text,
  },
  subGreeting: {
    fontSize: SIZES.small,
    color: COLORS.textLight,
  },
  statsContainer: {
    flexDirection: "row",
    paddingHorizontal: SIZES.medium,
    marginBottom: SIZES.medium,
    gap: SIZES.small,
  },
  statCard: {
    flex: 1,
    padding: SIZES.small,
    borderRadius: SIZES.base * 2,
    alignItems: "center",
  },
  statNumber: {
    fontSize: SIZES.large,
    fontFamily: FONTS.bold,
    color: COLORS.text,
  },
  statLabel: {
    fontSize: SIZES.small,
    color: COLORS.textLight,
  },
  listContent: {
    padding: SIZES.small,
  },
  columnWrapper: {
    justifyContent: "space-between",
  },
  tableCard: {
    width: "48%",
    backgroundColor: COLORS.white,
    padding: SIZES.medium,
    borderRadius: SIZES.base * 2,
    marginBottom: SIZES.small,
  },
  tableHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: SIZES.small,
  },
  tableNumber: {
    fontSize: SIZES.medium,
    fontFamily: FONTS.bold,
    color: COLORS.text,
  },
  statusBadge: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: SIZES.small,
    paddingVertical: 4,
    borderRadius: SIZES.base,
    gap: 4,
  },
  statusText: {
    fontSize: 10,
    fontFamily: FONTS.medium,
  },
  tableDetails: {
    marginBottom: SIZES.small,
  },
  detailRow: {
    flexDirection: "row",
    alignItems: "center",
    marginVertical: 2,
    gap: 4,
  },
  detailText: {
    fontSize: SIZES.small,
    color: COLORS.text,
  },
  activeOrder: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 4,
    gap: 4,
  },
  activeOrderText: {
    fontSize: SIZES.small,
    color: COLORS.primary,
    fontFamily: FONTS.medium,
  },
  emptyContainer: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: SIZES.xxLarge * 2,
  },
  emptyText: {
    fontSize: SIZES.medium,
    color: COLORS.textLight,
    marginTop: SIZES.medium,
  },
  footer: {
    padding: SIZES.medium,
    borderTopWidth: 1,
    borderTopColor: COLORS.gray + "20",
  },
  scanButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: COLORS.primary,
    paddingVertical: SIZES.medium,
    borderRadius: SIZES.base * 2,
    gap: SIZES.small,
  },
  scanButtonText: {
    color: COLORS.white,
    fontSize: SIZES.font,
    fontFamily: FONTS.medium,
  },
});
