import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Alert,
  ActivityIndicator,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Icon from "react-native-vector-icons/MaterialCommunityIcons";
import { COLORS, SIZES, FONTS, SHADOWS } from "../constants/theme";
import { useRouter } from "expo-router";
import { useAuth } from "../context/AuthContext";
import { bookingsAPI } from "../api/bookings";
import Button from "../components/Button";
import DateTimePicker from "@react-native-community/datetimepicker";

const BookingScreen = () => {
  const router = useRouter();
  const { isAuthenticated, user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showTimePicker, setShowTimePicker] = useState(false);
  const [availableTables, setAvailableTables] = useState([]);
  const [selectedTable, setSelectedTable] = useState(null);
  const [formData, setFormData] = useState({
    date: new Date(),
    time: new Date(),
    guests: 2,
    name: user?.first_name ? `${user.first_name} ${user.last_name}` : "",
    phone: user?.phone || "",
    email: user?.email || "",
    specialRequests: "",
  });

  useEffect(() => {
    if (!isAuthenticated) {
      router.push("/login");
      return;
    }
    checkAvailability();
  }, [formData.date, formData.time, formData.guests]);

  const checkAvailability = async () => {
    try {
      const dateStr = formData.date.toISOString().split("T")[0];
      const timeStr = formData.time
        .toTimeString()
        .split(" ")[0]
        .substring(0, 5);

      const tables = await bookingsAPI.getAvailableTables(
        dateStr,
        timeStr,
        formData.guests,
      );
      setAvailableTables(tables);
    } catch (error) {
      console.error("Error checking availability:", error);
    }
  };

  const handleDateChange = (event, selectedDate) => {
    setShowDatePicker(false);
    if (selectedDate) {
      setFormData({ ...formData, date: selectedDate });
    }
  };

  const handleTimeChange = (event, selectedTime) => {
    setShowTimePicker(false);
    if (selectedTime) {
      setFormData({ ...formData, time: selectedTime });
    }
  };

const handleBooking = async () => {
  if (!selectedTable) {
    Alert.alert("Error", "Please select a table");
    return;
  }

  if (!formData.name || !formData.phone || !formData.email) {
    Alert.alert("Error", "Please fill all required fields");
    return;
  }

  setLoading(true);
  try {
    const bookingData = {
      table: selectedTable.id,
      booking_date: formData.date.toISOString().split("T")[0],
      booking_time: formData.time.toTimeString().split(" ")[0].substring(0, 5),
      number_of_guests: formData.guests,
      customer_name: formData.name,
      customer_phone: formData.phone,
      customer_email: formData.email,
      special_requests: formData.specialRequests || "",
    };

    console.log("Sending booking data:", bookingData);

    const response = await bookingsAPI.createBooking(bookingData);
    console.log("Booking response:", response);

    if (response.success) {
      Alert.alert("Success", "Table booked successfully!", [
        { text: "OK", onPress: () => router.back() },
      ]);
    } else {
      Alert.alert("Error", response.message || "Booking failed");
    }
  } catch (error) {
    console.error("Booking error:", error);
    Alert.alert("Error", error.message || "Booking failed");
  } finally {
    setLoading(false);
  }
};
  const TableCard = ({ table, onSelect, isSelected }) => (
    <TouchableOpacity
      style={[
        styles.tableCard,
        isSelected && styles.tableCardSelected,
        SHADOWS.light,
      ]}
      onPress={() => onSelect(table)}
    >
      <View style={styles.tableHeader}>
        <Icon
          name="table-furniture"
          size={24}
          color={isSelected ? COLORS.white : COLORS.primary}
        />
        <Text
          style={[styles.tableNumber, isSelected && styles.tableTextSelected]}
        >
          Table {table.table_number}
        </Text>
      </View>
      <Text
        style={[styles.tableCapacity, isSelected && styles.tableTextSelected]}
      >
        Capacity: {table.capacity} persons
      </Text>
      <Text
        style={[styles.tableLocation, isSelected && styles.tableTextSelected]}
      >
        Location: {table.location}
      </Text>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()}>
            <Icon name="arrow-left" size={24} color={COLORS.text} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Book a Table</Text>
          <View style={{ width: 24 }} />
        </View>

        {/* Form */}
        <View style={styles.form}>
          {/* Date & Time */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Date & Time</Text>
            <View style={styles.row}>
              <TouchableOpacity
                style={[styles.dateTimeButton, SHADOWS.light]}
                onPress={() => setShowDatePicker(true)}
              >
                <Icon name="calendar" size={20} color={COLORS.primary} />
                <Text style={styles.dateTimeText}>
                  {formData.date.toLocaleDateString()}
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.dateTimeButton, SHADOWS.light]}
                onPress={() => setShowTimePicker(true)}
              >
                <Icon name="clock-outline" size={20} color={COLORS.primary} />
                <Text style={styles.dateTimeText}>
                  {formData.time.toLocaleTimeString([], {
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Number of Guests */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Number of Guests</Text>
            <View style={styles.guestSelector}>
              <TouchableOpacity
                style={styles.guestButton}
                onPress={() =>
                  setFormData({
                    ...formData,
                    guests: Math.max(1, formData.guests - 1),
                  })
                }
              >
                <Icon name="minus" size={20} color={COLORS.primary} />
              </TouchableOpacity>
              <Text style={styles.guestCount}>{formData.guests}</Text>
              <TouchableOpacity
                style={styles.guestButton}
                onPress={() =>
                  setFormData({ ...formData, guests: formData.guests + 1 })
                }
              >
                <Icon name="plus" size={20} color={COLORS.primary} />
              </TouchableOpacity>
            </View>
          </View>

          {/* Available Tables */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Available Tables</Text>
            {availableTables.length === 0 ? (
              <View style={styles.noTables}>
                <Icon name="table-off" size={40} color={COLORS.gray} />
                <Text style={styles.noTablesText}>No tables available</Text>
              </View>
            ) : (
              <View style={styles.tablesGrid}>
                {availableTables.map((table) => (
                  <TableCard
                    key={table.id}
                    table={table}
                    isSelected={selectedTable?.id === table.id}
                    onSelect={setSelectedTable}
                  />
                ))}
              </View>
            )}
          </View>

          {/* Contact Details */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Contact Details</Text>
            <TextInput
              style={styles.input}
              placeholder="Full Name"
              value={formData.name}
              onChangeText={(text) => setFormData({ ...formData, name: text })}
            />
            <TextInput
              style={styles.input}
              placeholder="Phone Number"
              value={formData.phone}
              onChangeText={(text) => setFormData({ ...formData, phone: text })}
              keyboardType="phone-pad"
            />
            <TextInput
              style={styles.input}
              placeholder="Email"
              value={formData.email}
              onChangeText={(text) => setFormData({ ...formData, email: text })}
              keyboardType="email-address"
              autoCapitalize="none"
            />
          </View>

          {/* Special Requests */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Special Requests (Optional)</Text>
            <TextInput
              style={[styles.input, styles.textArea]}
              placeholder="Any special requests..."
              value={formData.specialRequests}
              onChangeText={(text) =>
                setFormData({ ...formData, specialRequests: text })
              }
              multiline
              numberOfLines={4}
              textAlignVertical="top"
            />
          </View>

          {/* Book Button */}
          <Button
            title="Book Table"
            onPress={handleBooking}
            loading={loading}
            size="large"
            style={styles.bookButton}
          />
        </View>
      </ScrollView>

      {/* Date Picker */}
      {showDatePicker && (
        <DateTimePicker
          value={formData.date}
          mode="date"
          display="default"
          onChange={handleDateChange}
          minimumDate={new Date()}
        />
      )}

      {/* Time Picker */}
      {showTimePicker && (
        <DateTimePicker
          value={formData.time}
          mode="time"
          display="default"
          onChange={handleTimeChange}
        />
      )}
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
  form: {
    padding: SIZES.medium,
  },
  inputGroup: {
    marginBottom: SIZES.large,
  },
  label: {
    fontSize: SIZES.font,
    fontFamily: FONTS.medium,
    color: COLORS.text,
    marginBottom: SIZES.small,
  },
  row: {
    flexDirection: "row",
    gap: SIZES.small,
  },
  dateTimeButton: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: COLORS.white,
    padding: SIZES.medium,
    borderRadius: SIZES.base * 2,
    gap: SIZES.small,
  },
  dateTimeText: {
    flex: 1,
    fontSize: SIZES.font,
    color: COLORS.text,
  },
  guestSelector: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: SIZES.large,
    backgroundColor: COLORS.white,
    padding: SIZES.medium,
    borderRadius: SIZES.base * 2,
  },
  guestButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.surface,
    justifyContent: "center",
    alignItems: "center",
  },
  guestCount: {
    fontSize: SIZES.large,
    fontFamily: FONTS.bold,
    color: COLORS.text,
    minWidth: 50,
    textAlign: "center",
  },
  tablesGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: SIZES.small,
  },
  tableCard: {
    flex: 1,
    minWidth: "45%",
    backgroundColor: COLORS.white,
    padding: SIZES.medium,
    borderRadius: SIZES.base * 2,
    borderWidth: 2,
    borderColor: COLORS.gray + "20",
  },
  tableCardSelected: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  tableHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: SIZES.small,
    marginBottom: SIZES.small,
  },
  tableNumber: {
    fontSize: SIZES.medium,
    fontFamily: FONTS.bold,
    color: COLORS.text,
  },
  tableCapacity: {
    fontSize: SIZES.small,
    color: COLORS.textLight,
    marginBottom: 2,
  },
  tableLocation: {
    fontSize: SIZES.small,
    color: COLORS.textLight,
  },
  tableTextSelected: {
    color: COLORS.white,
  },
  noTables: {
    alignItems: "center",
    justifyContent: "center",
    padding: SIZES.large,
    backgroundColor: COLORS.surface,
    borderRadius: SIZES.base * 2,
  },
  noTablesText: {
    fontSize: SIZES.font,
    color: COLORS.textLight,
    marginTop: SIZES.small,
  },
  input: {
    backgroundColor: COLORS.white,
    padding: SIZES.medium,
    borderRadius: SIZES.base * 2,
    fontSize: SIZES.font,
    color: COLORS.text,
    marginBottom: SIZES.small,
  },
  textArea: {
    height: 100,
  },
  bookButton: {
    marginTop: SIZES.medium,
  },
});

export default BookingScreen;
