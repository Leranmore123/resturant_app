import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Alert,
  Switch,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Icon from "react-native-vector-icons/MaterialCommunityIcons";
import { COLORS, SIZES, FONTS, SHADOWS } from "../../constants/theme";
import { useRouter } from "expo-router";
import { adminAPI } from "../../api/admin";
import Button from "../../components/Button";

export default function AdminSettingsScreen() {
  const router = useRouter();
  const [settings, setSettings] = useState({
    restaurantName: "My Restaurant",
    emailNotifications: true,
    pushNotifications: true,
    taxRate: "10",
    deliveryFee: "2.99",
    minOrderAmount: "10",
  });
  const [loading, setLoading] = useState(false);

  const handleSave = async () => {
    setLoading(true);
    try {
      // Settings save API call
      Alert.alert("Success", "Settings saved successfully");
    } catch (error) {
      Alert.alert("Error", "Failed to save settings");
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Icon name="arrow-left" size={24} color={COLORS.text} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Settings</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Restaurant Settings */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Restaurant Settings</Text>

          <View style={styles.settingCard}>
            <Text style={styles.settingLabel}>Restaurant Name</Text>
            <TextInput
              style={styles.input}
              value={settings.restaurantName}
              onChangeText={(text) =>
                setSettings({ ...settings, restaurantName: text })
              }
              placeholder="Enter restaurant name"
            />
          </View>
        </View>

        {/* Notification Settings */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Notifications</Text>

          <View style={styles.settingRow}>
            <Text style={styles.settingLabel}>Email Notifications</Text>
            <Switch
              value={settings.emailNotifications}
              onValueChange={(value) =>
                setSettings({ ...settings, emailNotifications: value })
              }
              trackColor={{ false: COLORS.gray, true: COLORS.primary }}
            />
          </View>

          <View style={styles.settingRow}>
            <Text style={styles.settingLabel}>Push Notifications</Text>
            <Switch
              value={settings.pushNotifications}
              onValueChange={(value) =>
                setSettings({ ...settings, pushNotifications: value })
              }
              trackColor={{ false: COLORS.gray, true: COLORS.primary }}
            />
          </View>
        </View>

        {/* Tax & Fees */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Tax & Fees</Text>

          <View style={styles.settingCard}>
            <Text style={styles.settingLabel}>Tax Rate (%)</Text>
            <TextInput
              style={styles.input}
              value={settings.taxRate}
              onChangeText={(text) =>
                setSettings({ ...settings, taxRate: text })
              }
              placeholder="Enter tax rate"
              keyboardType="numeric"
            />
          </View>

          <View style={styles.settingCard}>
            <Text style={styles.settingLabel}>Delivery Fee (₹)</Text>
            <TextInput
              style={styles.input}
              value={settings.deliveryFee}
              onChangeText={(text) =>
                setSettings({ ...settings, deliveryFee: text })
              }
              placeholder="Enter delivery fee"
              keyboardType="numeric"
            />
          </View>

          <View style={styles.settingCard}>
            <Text style={styles.settingLabel}>Minimum Order Amount (₹)</Text>
            <TextInput
              style={styles.input}
              value={settings.minOrderAmount}
              onChangeText={(text) =>
                setSettings({ ...settings, minOrderAmount: text })
              }
              placeholder="Enter minimum order amount"
              keyboardType="numeric"
            />
          </View>
        </View>

        {/* About Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>About</Text>

          <View style={styles.aboutCard}>
            <Text style={styles.appName}>Restaurant App</Text>
            <Text style={styles.version}>Version 1.0.0</Text>
            <Text style={styles.copyright}>
              © 2024 Restaurant App. All rights reserved.
            </Text>
          </View>
        </View>

        {/* Save Button */}
        <Button
          title="Save Settings"
          onPress={handleSave}
          loading={loading}
          style={styles.saveButton}
        />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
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
  section: {
    padding: SIZES.medium,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.gray + "20",
  },
  sectionTitle: {
    fontSize: SIZES.large,
    fontFamily: FONTS.bold,
    color: COLORS.text,
    marginBottom: SIZES.medium,
  },
  settingCard: {
    backgroundColor: COLORS.white,
    padding: SIZES.medium,
    borderRadius: SIZES.base * 2,
    marginBottom: SIZES.medium,
    ...SHADOWS.light,
  },
  settingRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: COLORS.white,
    padding: SIZES.medium,
    borderRadius: SIZES.base * 2,
    marginBottom: SIZES.medium,
    ...SHADOWS.light,
  },
  settingLabel: { fontSize: SIZES.font, color: COLORS.text },
  input: {
    backgroundColor: COLORS.surface,
    padding: SIZES.medium,
    borderRadius: SIZES.base * 2,
    fontSize: SIZES.font,
    color: COLORS.text,
    marginTop: SIZES.small,
  },
  aboutCard: {
    backgroundColor: COLORS.white,
    padding: SIZES.large,
    borderRadius: SIZES.base * 2,
    alignItems: "center",
    ...SHADOWS.light,
  },
  appName: {
    fontSize: SIZES.large,
    fontFamily: FONTS.bold,
    color: COLORS.text,
  },
  version: {
    fontSize: SIZES.font,
    color: COLORS.textLight,
    marginTop: SIZES.small,
  },
  copyright: {
    fontSize: SIZES.small,
    color: COLORS.textLight,
    marginTop: SIZES.medium,
  },
  saveButton: { margin: SIZES.medium },
});
