import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Dimensions,
  RefreshControl,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Icon from "react-native-vector-icons/MaterialCommunityIcons";
import { COLORS, SIZES, FONTS, SHADOWS } from "../../constants/theme";
import { useRouter } from "expo-router";
import { adminAPI } from "../../api/admin";
import { LineChart, BarChart, PieChart } from "react-native-chart-kit";
import * as Print from "expo-print";
import * as Sharing from "expo-sharing";

const AnalyticsScreen = () => {
  const router = useRouter();
  const [period, setPeriod] = useState("week");
  const [revenueData, setRevenueData] = useState(null);
  const [topItems, setTopItems] = useState([]);
  const [categoryStats, setCategoryStats] = useState([]);
  const [orderStats, setOrderStats] = useState({});
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    loadData();
  }, [period]);

  const loadData = async () => {
    setLoading(true);
    try {
      // દરેક API કૉલને અલગ try-catch માં રાખો
      let revenue = null;
      let items = [];
      let categories = [];
      let orders = {};

      try {
        revenue = await adminAPI.getRevenueChart(period);
        console.log("Revenue data:", revenue);
      } catch (error) {
        console.error("Revenue chart error:", error);
      }

      try {
        items = await adminAPI.getTopItems();
        console.log("Top items:", items);
        setTopItems(Array.isArray(items) ? items : []);
      } catch (error) {
        console.error("Top items error:", error);
        setTopItems([]);
      }

      try {
        categories = await adminAPI.getCategoryStats();
        console.log("Category stats:", categories);
        setCategoryStats(Array.isArray(categories) ? categories : []);
      } catch (error) {
        console.error("Category stats error:", error);
        setCategoryStats([]);
      }

      try {
        orders = await adminAPI.getOrderStats();
        console.log("Order stats:", orders);
        setOrderStats(orders || {});
      } catch (error) {
        console.error("Order stats error:", error);
        setOrderStats({});
      }

      setRevenueData(revenue);
    } catch (error) {
      console.error("Error loading analytics:", error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    loadData();
  };

  const generatePDF = async () => {
    // PDF generation code...
  };

  const screenWidth = Dimensions.get("window").width - 32;

  // ✅ ફિક્સ્ડ ચાર્ટ કન્ફિગ
  const chartConfig = {
    backgroundColor: COLORS.white,
    backgroundGradientFrom: COLORS.white,
    backgroundGradientTo: COLORS.white,
    decimalPlaces: 0,
    // ✅ IMPORTANT: color ફંક્શન હોવું જોઈએ, સ્ટ્રિંગ નહીં
    color: (opacity = 1) => `rgba(255, 107, 107, ${opacity})`,
    labelColor: (opacity = 1) => `rgba(0, 0, 0, ${opacity})`,
    style: {
      borderRadius: 16,
    },
    propsForDots: {
      r: "6",
      strokeWidth: "2",
      stroke: "#FF6B6B",
    },
  };

  // ✅ ડેટા પ્રોસેસ કરવાનું ફંક્શન
  const getChartData = () => {
    if (
      !revenueData ||
      !revenueData.labels ||
      revenueData.labels.length === 0
    ) {
      return null;
    }

    return {
      labels: revenueData.labels,
      datasets: revenueData.datasets.map((dataset) => ({
        ...dataset,
        // ✅ કલરને ફંક્શનમાં કન્વર્ટ કરો
        color: (opacity = 1) => {
          if (dataset.color) {
            // હેક્સ કલરને rgba માં કન્વર્ટ કરો
            const hex = dataset.color.replace("#", "");
            const r = parseInt(hex.substring(0, 2), 16);
            const g = parseInt(hex.substring(2, 4), 16);
            const b = parseInt(hex.substring(4, 6), 16);
            return `rgba(${r}, ${g}, ${b}, ${opacity})`;
          }
          return `rgba(255, 107, 107, ${opacity})`;
        },
      })),
    };
  };

  const chartData = getChartData();

  const pieData = categoryStats.map((cat, index) => ({
    name: cat.name,
    population: cat.total_orders || 1,
    color: `hsl(${index * 45}, 70%, 50%)`,
    legendFontColor: COLORS.text,
    legendFontSize: 12,
  }));

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Icon name="arrow-left" size={24} color={COLORS.text} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Analytics</Text>
        <TouchableOpacity onPress={generatePDF}>
          <Icon name="file-pdf-box" size={24} color={COLORS.primary} />
        </TouchableOpacity>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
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

        {/* Revenue Chart - FIXED VERSION */}
        <View style={styles.chartContainer}>
          <Text style={styles.chartTitle}>Revenue Trend</Text>
          {chartData ? (
            <LineChart
              data={chartData}
              width={screenWidth}
              height={220}
              chartConfig={chartConfig}
              bezier
              style={styles.chart}
            />
          ) : (
            <View style={styles.noDataContainer}>
              <Icon name="chart-line" size={48} color={COLORS.gray} />
              <Text style={styles.noDataText}>No revenue data available</Text>
            </View>
          )}
        </View>

        {/* Category Distribution */}
        {pieData.length > 0 ? (
          <View style={styles.chartContainer}>
            <Text style={styles.chartTitle}>Orders by Category</Text>
            <PieChart
              data={pieData}
              width={screenWidth}
              height={220}
              chartConfig={chartConfig}
              accessor="population"
              backgroundColor="transparent"
              paddingLeft="15"
              style={styles.chart}
            />
          </View>
        ) : null}

        {/* Order Status */}
        {Object.keys(orderStats).length > 0 && (
          <View style={styles.chartContainer}>
            <Text style={styles.chartTitle}>Order Status</Text>
            <BarChart
              data={{
                labels: Object.keys(orderStats),
                datasets: [
                  {
                    data: Object.values(orderStats),
                  },
                ],
              }}
              width={screenWidth}
              height={220}
              yAxisLabel=""
              chartConfig={chartConfig}
              style={styles.chart}
            />
          </View>
        )}

        {/* Top Items Table */}
        {topItems.length > 0 && (
          <View style={styles.tableContainer}>
            <Text style={styles.chartTitle}>Top Selling Items</Text>
            {topItems.map((item, index) => (
              <View key={index} style={[styles.tableRow, SHADOWS.light]}>
                <View style={styles.rankContainer}>
                  <Text style={styles.rankText}>{index + 1}</Text>
                </View>
                <View style={styles.itemInfo}>
                  <Text style={styles.itemName}>{item.name}</Text>
                  <Text style={styles.itemCategory}>{item.category}</Text>
                </View>
                <View style={styles.itemStats}>
                  <Text style={styles.itemCount}>{item.order_count} sold</Text>
                  <Text style={styles.itemRevenue}>₹{item.revenue}</Text>
                </View>
              </View>
            ))}
          </View>
        )}

        {/* No Data Message */}
        {!loading &&
          !revenueData &&
          topItems.length === 0 &&
          categoryStats.length === 0 && (
            <View style={styles.emptyContainer}>
              <Icon name="chart-box" size={64} color={COLORS.gray} />
              <Text style={styles.emptyText}>No analytics data available</Text>
              <Text style={styles.emptySubText}>Pull down to refresh</Text>
            </View>
          )}
      </ScrollView>
    </SafeAreaView>
  );
};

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
    borderBottomWidth: 1,
    borderBottomColor: COLORS.gray + "20",
  },
  headerTitle: {
    fontSize: SIZES.large,
    fontFamily: FONTS.bold,
    color: COLORS.text,
  },
  periodContainer: {
    flexDirection: "row",
    paddingHorizontal: SIZES.medium,
    paddingVertical: SIZES.medium,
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
  tableContainer: {
    padding: SIZES.medium,
  },
  tableRow: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: COLORS.white,
    padding: SIZES.medium,
    borderRadius: SIZES.base * 2,
    marginBottom: SIZES.small,
  },
  rankContainer: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: COLORS.primary,
    justifyContent: "center",
    alignItems: "center",
    marginRight: SIZES.small,
  },
  rankText: {
    color: COLORS.white,
    fontSize: SIZES.small,
    fontFamily: FONTS.bold,
  },
  itemInfo: {
    flex: 1,
  },
  itemName: {
    fontSize: SIZES.font,
    fontFamily: FONTS.medium,
    color: COLORS.text,
  },
  itemCategory: {
    fontSize: SIZES.small,
    color: COLORS.textLight,
  },
  itemStats: {
    alignItems: "flex-end",
  },
  itemCount: {
    fontSize: SIZES.small,
    color: COLORS.primary,
  },
  itemRevenue: {
    fontSize: SIZES.small,
    color: COLORS.text,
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
  emptySubText: {
    fontSize: SIZES.small,
    color: COLORS.gray,
    marginTop: 4,
  },
});

export default AnalyticsScreen;
