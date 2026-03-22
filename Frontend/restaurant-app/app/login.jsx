import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Alert,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Icon from "react-native-vector-icons/MaterialCommunityIcons";
import { COLORS, SIZES, FONTS } from "../constants/theme";
import { useRouter } from "expo-router";
import { useAuth } from "../context/AuthContext";
import Button from "../components/Button";

export default function LoginScreen() {
  const router = useRouter();
  const { login } = useAuth();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});

  // ટેસ્ટ ક્રેડેન્શિયલ્સ
  const testCredentials = [
    {
      role: "Admin",
      username: "admin",
      password: "admin123",
      color: COLORS.error,
    },
    {
      role: "Kitchen",
      username: "kitchen",
      password: "kitchen123",
      color: COLORS.warning,
    },
    {
      role: "Waiter",
      username: "waiter",
      password: "waiter123",
      color: COLORS.success,
    },
    {
      role: "Customer",
      username: "customer",
      password: "customer123",
      color: COLORS.info,
    },
  ];

  const validateForm = () => {
    const newErrors = {};

    if (!username.trim()) {
      newErrors.username = "Username is required";
    }

    if (!password) {
      newErrors.password = "Password is required";
    } else if (password.length < 6) {
      newErrors.password = "Password must be at least 6 characters";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

const handleLogin = async () => {
  if (!validateForm()) return;

  setLoading(true);
  try {
    const result = await login({ username, password });
    console.log("Login result:", result); // ડીબગ માટે

    if (!result.success) {
      Alert.alert("Login Failed", result.error || "Invalid credentials");
    }
    // રીડાયરેક્ટ AuthContext માંથી ઓટોમેટિક થશે
  } catch (error) {
    console.error("Login error:", error);
    Alert.alert("Error", "Something went wrong. Please try again.");
  } finally {
    setLoading(false);
  }
};

  const fillTestCredentials = (creds) => {
    setUsername(creds.username);
    setPassword(creds.password);
    setErrors({});
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={styles.keyboardView}
      >
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
        >
          {/* Back Button */}
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => router.back()}
          >
            <Icon name="arrow-left" size={24} color={COLORS.text} />
          </TouchableOpacity>

          {/* Logo and Title */}
          <View style={styles.header}>
            <View style={styles.logoContainer}>
              <Icon name="food" size={80} color={COLORS.primary} />
            </View>
            <Text style={styles.title}>Welcome Back!</Text>
            <Text style={styles.subtitle}>Sign in to continue</Text>
          </View>

          {/* Test Credentials Buttons */}
          <View style={styles.testContainer}>
            <Text style={styles.testTitle}>Test Login As:</Text>
            <View style={styles.testButtons}>
              {testCredentials.map((creds, index) => (
                <TouchableOpacity
                  key={index}
                  style={[
                    styles.testButton,
                    { backgroundColor: creds.color + "20" },
                  ]}
                  onPress={() => fillTestCredentials(creds)}
                >
                  <Text style={[styles.testButtonText, { color: creds.color }]}>
                    {creds.role}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* Form */}
          <View style={styles.form}>
            {/* Username */}
            <View style={styles.inputContainer}>
              <Icon
                name="account-outline"
                size={20}
                color={COLORS.gray}
                style={styles.inputIcon}
              />
              <TextInput
                style={[styles.input, errors.username && styles.inputError]}
                placeholder="Username or Email"
                value={username}
                onChangeText={setUsername}
                autoCapitalize="none"
                placeholderTextColor={COLORS.gray}
              />
            </View>
            {errors.username && (
              <Text style={styles.errorMessage}>{errors.username}</Text>
            )}

            {/* Password */}
            <View style={styles.inputContainer}>
              <Icon
                name="lock-outline"
                size={20}
                color={COLORS.gray}
                style={styles.inputIcon}
              />
              <TextInput
                style={[styles.input, errors.password && styles.inputError]}
                placeholder="Password"
                value={password}
                onChangeText={setPassword}
                secureTextEntry={!showPassword}
                placeholderTextColor={COLORS.gray}
              />
              <TouchableOpacity onPress={() => setShowPassword(!showPassword)}>
                <Icon
                  name={showPassword ? "eye-off-outline" : "eye-outline"}
                  size={20}
                  color={COLORS.gray}
                />
              </TouchableOpacity>
            </View>
            {errors.password && (
              <Text style={styles.errorMessage}>{errors.password}</Text>
            )}

            {/* Forgot Password */}
            <TouchableOpacity style={styles.forgotPassword}>
              <Text style={styles.forgotPasswordText}>Forgot Password?</Text>
            </TouchableOpacity>

            {/* Login Button */}
            <Button
              title="Login"
              onPress={handleLogin}
              loading={loading}
              style={styles.loginButton}
            />

            {/* Sign Up Link */}
            <View style={styles.footer}>
              <Text style={styles.footerText}>Don't have an account? </Text>
              <TouchableOpacity onPress={() => router.push("/register")}>
                <Text style={styles.signUpText}>Sign Up</Text>
              </TouchableOpacity>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  keyboardView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingBottom: SIZES.medium,
  },
  backButton: {
    padding: SIZES.medium,
  },
  header: {
    alignItems: "center",
    paddingTop: SIZES.medium,
    paddingBottom: SIZES.large,
  },
  logoContainer: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: COLORS.primary + "20",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: SIZES.medium,
  },
  title: {
    fontSize: SIZES.xxLarge,
    fontFamily: FONTS.bold,
    color: COLORS.text,
  },
  subtitle: {
    fontSize: SIZES.font,
    color: COLORS.textLight,
    marginTop: 4,
  },
  testContainer: {
    paddingHorizontal: SIZES.large,
    marginBottom: SIZES.medium,
  },
  testTitle: {
    fontSize: SIZES.font,
    fontFamily: FONTS.medium,
    color: COLORS.text,
    marginBottom: SIZES.small,
  },
  testButtons: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: SIZES.small,
  },
  testButton: {
    paddingHorizontal: SIZES.medium,
    paddingVertical: SIZES.small,
    borderRadius: SIZES.base * 2,
    marginRight: SIZES.small,
    marginBottom: SIZES.small,
  },
  testButtonText: {
    fontSize: SIZES.small,
    fontFamily: FONTS.medium,
  },
  form: {
    paddingHorizontal: SIZES.large,
    paddingTop: SIZES.medium,
  },
  inputContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: COLORS.surface,
    borderRadius: SIZES.base * 2,
    paddingHorizontal: SIZES.medium,
    marginBottom: 4,
    height: 55,
  },
  inputIcon: {
    marginRight: SIZES.small,
  },
  input: {
    flex: 1,
    fontSize: SIZES.font,
    color: COLORS.text,
    height: "100%",
  },
  inputError: {
    borderWidth: 1,
    borderColor: COLORS.error,
  },
  errorMessage: {
    fontSize: SIZES.small,
    color: COLORS.error,
    marginBottom: SIZES.small,
    marginLeft: SIZES.small,
  },
  forgotPassword: {
    alignSelf: "flex-end",
    marginVertical: SIZES.small,
  },
  forgotPasswordText: {
    fontSize: SIZES.small,
    color: COLORS.primary,
  },
  loginButton: {
    marginTop: SIZES.medium,
  },
  footer: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    marginTop: SIZES.large,
  },
  footerText: {
    fontSize: SIZES.font,
    color: COLORS.textLight,
  },
  signUpText: {
    fontSize: SIZES.font,
    color: COLORS.primary,
    fontFamily: FONTS.bold,
  },
});
