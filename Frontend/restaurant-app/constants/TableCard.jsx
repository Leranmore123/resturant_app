import React from "react";
import { View, Text, StyleSheet, TouchableOpacity } from "react-native";
import Icon from "react-native-vector-icons/MaterialCommunityIcons";
import { COLORS, SIZES, FONTS, SHADOWS } from "../constants/theme";

const TableCard = ({ table, onPress }) => {
  // સ્ટેટસ પ્રમાણે રંગ નક્કી કરો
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

  // સ્ટેટસ પ્રમાણે આઇકન નક્કી કરો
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

  return (
    <TouchableOpacity
      style={[styles.card, SHADOWS.light]}
      onPress={onPress}
      activeOpacity={0.8}
    >
      <View style={styles.header}>
        <Text style={styles.tableNumber}>Table {table.table_number}</Text>
        <View
          style={[
            styles.statusBadge,
            { backgroundColor: getStatusColor(table.status) + "20" },
          ]}
        >
          <Icon
            name={getStatusIcon(table.status)}
            size={14}
            color={getStatusColor(table.status)}
          />
          <Text
            style={[styles.statusText, { color: getStatusColor(table.status) }]}
          >
            {table.status.toUpperCase()}
          </Text>
        </View>
      </View>

      <View style={styles.details}>
        <View style={styles.detailRow}>
          <Icon name="account-group" size={16} color={COLORS.primary} />
          <Text style={styles.detailText}>
            Capacity: {table.capacity} persons
          </Text>
        </View>
        <View style={styles.detailRow}>
          <Icon name="map-marker" size={16} color={COLORS.primary} />
          <Text style={styles.detailText}>Location: {table.location}</Text>
        </View>
      </View>

      {table.status === "occupied" && (
        <View style={styles.activeOrder}>
          <Icon name="food" size={14} color={COLORS.primary} />
          <Text style={styles.activeOrderText}>Active Order</Text>
        </View>
      )}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.white,
    borderRadius: SIZES.base * 2,
    padding: SIZES.medium,
    marginBottom: SIZES.small,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: SIZES.small,
  },
  tableNumber: {
    fontSize: SIZES.large,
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
  details: {
    gap: 4,
  },
  detailRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: SIZES.small,
  },
  detailText: {
    fontSize: SIZES.small,
    color: COLORS.text,
  },
  activeOrder: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: SIZES.small,
    gap: 4,
  },
  activeOrderText: {
    fontSize: SIZES.small,
    color: COLORS.primary,
    fontFamily: FONTS.medium,
  },
});

export default TableCard;
