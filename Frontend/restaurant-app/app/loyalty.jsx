import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { COLORS, SIZES, FONTS } from "../constants/theme";

export default function LoyaltyScreen() {
  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.text}>Loyalty Screen</Text>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: COLORS.background,
  },
  text: {
    fontSize: SIZES.large,
    color: COLORS.text,
    fontFamily: FONTS.regular,
  },
});
