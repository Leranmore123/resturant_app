import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
  Dimensions,
} from "react-native";
import Icon from "react-native-vector-icons/MaterialCommunityIcons";
import { COLORS, SIZES, FONTS, SHADOWS } from "../../constants/theme";
import { useRouter } from "expo-router";
import { adminAPI } from "../../api/admin";
import { useAuth } from "../../context/AuthContext";
import { LineChart } from "react-native-chart-kit";

export default function AdminDashboard() {
  const router = useRouter();
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [revenueData, setRevenueData] = useState(null);
  const [refreshing, setRefreshing] = useState(false);
  const [period, setPeriod] = useState("week");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, [period]);

  const loadData = async () => {
    setLoading(true);
    try {
      // બંને API કૉલ્સને try-catch માં અલગ કરો
      let statsData = null;
      let chartData = null;

      try {
        statsData = await adminAPI.getDashboardStats();
        console.log("Stats data:", statsData);
      } catch (error) {
        console.error("Stats API error:", error);
      }

      try {
        chartData = await adminAPI.getRevenueChart(period);
        console.log("Chart data:", chartData);
      } catch (error) {
        console.error("Chart API error:", error);
      }

      setStats(statsData);
      setRevenueData(chartData);
    } catch (error) {
      console.error("Error loading admin data:", error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    loadData();
  };

  const menuItems = [
    {
      title: "Menu Management",
      icon: "food",
      route: "/admin/menu-manager",
      color: "#FF6B6B",
    },
    {
      title: "Table Management",
      icon: "table",
      route: "/admin/table-manager",
      color: "#4ECDC4",
    },
    {
      title: "Inventory",
      icon: "package",
      route: "/admin/inventory",
      color: "#45B7D1",
    },
    {
      title: "All Orders",
      icon: "clipboard-list",
      route: "/admin/orders",
      color: "#96CEB4",
    },
    {
      title: "Analytics",
      icon: "chart-box",
      route: "/admin/analytics",
      color: "#FFEEAD",
    },
    {
      title: "Users",
      icon: "account-group",
      route: "/admin/users",
      color: "#D4A5A5",
    },
  ];

  const StatCard = ({ title, value, icon, color }) => (
    <View style={[styles.statCard, SHADOWS.light]}>
      <View style={[styles.statIcon, { backgroundColor: color + "20" }]}>
        <Icon name={icon} size={24} color={color} />
      </View>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{title}</Text>
    </View>
  );

  const screenWidth = Dimensions.get("window").width - 32;

  // જો revenueData ન હોય તો ડિફોલ્ટ ડેટા બનાવો
  const getChartData = () => {
    if (revenueData && revenueData.labels && revenueData.labels.length > 0) {
      return {
        labels: revenueData.labels,
        datasets: revenueData.datasets.map((dataset) => ({
          ...dataset,
          // કલરને ફંક્શનમાં કન્વર્ટ કરો
          color: (opacity = 1) => {
            if (typeof dataset.color === "string") {
              // હેક્સ કલરને rgba માં કન્વર્ટ કરો
              const hex = dataset.color.replace("#", "");
              const r = parseInt(hex.substring(0, 2), 16);
              const g = parseInt(hex.substring(2, 4), 16);
              const b = parseInt(hex.substring(4, 6), 16);
              return `rgba(${r}, ${g}, ${b}, ${opacity})`;
            }
            return `rgba(78, 205, 196, ${opacity})`;
          },
        })),
      };
    }
    return null;
  };

  return (
    <ScrollView
      style={styles.container}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
      }
    >
      {/* Welcome Section */}
      <View style={styles.welcomeSection}>
        <Text style={styles.welcomeText}>Welcome back,</Text>
        <Text style={styles.userName}>{user?.first_name || "Admin"}! 👋</Text>
      </View>

      {/* Period Selector */}
      <View style={styles.periodContainer}>
        {["week", "month", "year"].map((p) => (
          <TouchableOpacity
            key={p}
            style={[
              styles.periodButton,
              period === p && styles.periodButtonActive,
            ]}
            onPress={() => setPeriod(p)}
          >
            <Text
              style={[
                styles.periodText,
                period === p && styles.periodTextActive,
              ]}
            >
              {p.charAt(0).toUpperCase() + p.slice(1)}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Stats Grid - Only show if stats exists */}
      {stats && (
        <View style={styles.statsGrid}>
          <StatCard
            title="Today's Orders"
            value={stats.today?.orders || 0}
            icon="food"
            color={COLORS.primary}
          />
          <StatCard
            title="Today's Revenue"
            value={`₹${stats.today?.revenue || 0}`}
            icon="cash"
            color={COLORS.success}
          />
          <StatCard
            title="Total Users"
            value={stats.total?.users || 0}
            icon="account-group"
            color={COLORS.info}
          />
          <StatCard
            title="Total Tables"
            value={stats.total?.tables || 0}
            icon="table"
            color={COLORS.secondary}
          />
        </View>
      )}

      {/* Revenue Chart - FINAL FIXED VERSION */}
      <View style={styles.chartContainer}>
        <Text style={styles.chartTitle}>Revenue Trend ({period})</Text>
        {getChartData() ? (
          <LineChart
            data={getChartData()}
            width={screenWidth}
            height={220}
            chartConfig={{
              backgroundColor: COLORS.white,
              backgroundGradientFrom: COLORS.white,
              backgroundGradientTo: COLORS.white,
              decimalPlaces: 0,
              // ✅ IMPORTANT: આ ફંક્શન હોવું જોઈએ
              color: (opacity = 1) => `rgba(78, 205, 196, ${opacity})`,
              labelColor: (opacity = 1) => `rgba(0, 0, 0, ${opacity})`,
              style: {
                borderRadius: 16,
              },
              propsForDots: {
                r: "6",
                strokeWidth: "2",
                stroke: "#4ECDC4",
              },
            }}
            bezier
            style={styles.chart}
          />
        ) : (
          <View style={styles.noDataContainer}>
            <Icon name="chart-line" size={48} color={COLORS.gray} />
            <Text style={styles.noDataText}>No revenue data available</Text>
            <Text style={styles.noDataSubText}>Pull down to refresh</Text>
          </View>
        )}
      </View>

      {/* Quick Actions Menu */}
      <Text style={styles.sectionTitle}>Quick Actions</Text>
      <View style={styles.menuGrid}>
        {menuItems.map((item, index) => (
          <TouchableOpacity
            key={index}
            style={[styles.menuCard, SHADOWS.light]}
            onPress={() => router.push(item.route)}
          >
            <View
              style={[styles.menuIcon, { backgroundColor: item.color + "20" }]}
            >
              <Icon name={item.icon} size={32} color={item.color} />
            </View>
            <Text style={styles.menuTitle}>{item.title}</Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Loading State */}
      {loading && !stats && !revenueData && (
        <View style={styles.loadingContainer}>
          <Text style={styles.loadingText}>Loading dashboard...</Text>
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  welcomeSection: {
    padding: SIZES.medium,
  },
  welcomeText: {
    fontSize: SIZES.font,
    color: COLORS.textLight,
  },
  userName: {
    fontSize: SIZES.xxLarge,
    fontFamily: FONTS.bold,
    color: COLORS.text,
  },
  periodContainer: {
    flexDirection: "row",
    paddingHorizontal: SIZES.medium,
    marginBottom: SIZES.medium,
    gap: SIZES.small,
  },
  periodButton: {
    flex: 1,
    paddingVertical: SIZES.small,
    alignItems: "center",
    borderRadius: SIZES.base * 2,
    backgroundColor: COLORS.surface,
  },
  periodButtonActive: {
    backgroundColor: COLORS.primary,
  },
  periodText: {
    fontSize: SIZES.small,
    color: COLORS.text,
    fontFamily: FONTS.medium,
  },
  periodTextActive: {
    color: COLORS.white,
  },
  statsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    paddingHorizontal: SIZES.small,
    gap: SIZES.small,
    marginBottom: SIZES.medium,
  },
  statCard: {
    width: "47%",
    backgroundColor: COLORS.white,
    padding: SIZES.medium,
    borderRadius: SIZES.base * 2,
    alignItems: "center",
  },
  statIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: SIZES.small,
  },
  statValue: {
    fontSize: SIZES.large,
    fontFamily: FONTS.bold,
    color: COLORS.text,
  },
  statLabel: {
    fontSize: SIZES.small,
    color: COLORS.textLight,
  },
  chartContainer: {
    padding: SIZES.medium,
  },
  chartTitle: {
    fontSize: SIZES.medium,
    fontFamily: FONTS.bold,
    color: COLORS.text,
    marginBottom: SIZES.small,
  },
  chart: {
    borderRadius: SIZES.base * 2,
  },
  noDataContainer: {
    height: 220,
    backgroundColor: COLORS.surface,
    borderRadius: SIZES.base * 2,
    justifyContent: "center",
    alignItems: "center",
  },
  noDataText: {
    color: COLORS.textLight,
    fontSize: SIZES.medium,
    marginTop: SIZES.small,
  },
  noDataSubText: {
    color: COLORS.gray,
    fontSize: SIZES.small,
    marginTop: 4,
  },
  sectionTitle: {
    fontSize: SIZES.large,
    fontFamily: FONTS.bold,
    color: COLORS.text,
    paddingHorizontal: SIZES.medium,
    marginVertical: SIZES.small,
  },
  menuGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    paddingHorizontal: SIZES.small,
    gap: SIZES.small,
    paddingBottom: SIZES.medium,
  },
  menuCard: {
    width: "30%",
    backgroundColor: COLORS.white,
    padding: SIZES.medium,
    borderRadius: SIZES.base * 2,
    alignItems: "center",
  },
  menuIcon: {
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: SIZES.small,
  },
  menuTitle: {
    fontSize: SIZES.small,
    color: COLORS.text,
    textAlign: "center",
  },
  loadingContainer: {
    padding: SIZES.xxLarge,
    alignItems: "center",
  },
  loadingText: {
    color: COLORS.textLight,
    fontSize: SIZES.medium,
  },
});
