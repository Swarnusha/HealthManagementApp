import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ImageBackground,
  Image,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  ActivityIndicator,
  Alert,
} from "react-native";
import { Picker } from "@react-native-picker/picker"; // <-- import Picker
import AsyncStorage from "@react-native-async-storage/async-storage";
import apiService from "../services/apiService";
import { useRole } from "../context/RoleContext";
import axios from "axios";

export default function LoginScreen({ navigation, route }: any) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("patient"); // default role
  const [showPassword, setShowPassword] = useState(false); 
  const [loading, setLoading] = useState(false);
  const [recoveryStep, setRecoveryStep] = useState<0 | 1 | 2>(
    route?.params?.token ? 2 : 0
  );
  const [token, setToken] = useState(route?.params?.token || "");
  const [newPassword, setNewPassword] = useState("");

  const { setRole: setGlobalRole } = useRole();

  useEffect(() => {
    const loadStoredEmail = async () => {
      try {
        const storedUser = await apiService.getStoredUser();
        if (storedUser?.user?.email) setEmail(storedUser.user.email);
      } catch (err) {
        console.error("Failed to load stored email:", err);
      }
    };
    loadStoredEmail();
  }, []);

  // ====================== LOGIN ======================
  const handleLogin = async () => {
    if (!email.trim() || !password.trim()) {
      Alert.alert("Missing Fields", "Please enter both email and password");
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      Alert.alert("Invalid Email", "Please enter a valid email address");
      return;
    }

    setLoading(true);
    try {
      const { user, token } = await apiService.loginUser({
        email: email.trim(),
        password: password.trim(),
      });

      if (!user?.role) throw new Error("User role not found");

      // Optional: enforce login role matches selected role
      if (user.role !== role) {
        Alert.alert(
          "Role Mismatch",
          `Your account is registered as ${user.role}, not ${role}.`
        );
        setLoading(false);
        return;
      }

      await AsyncStorage.setItem("user", JSON.stringify({ user, token }));
      setGlobalRole(user.role);

      Alert.alert("Success", `Welcome ${user.name}!`);

      navigation.replace(
        user.role === "doctor" ? "DoctorDashboard" : "PatientDashboard"
      );
    } catch (error: any) {
      console.error("Login Error:", error);
      const msg =
        error?.response?.data?.msg || error.message || "Invalid credentials";
      Alert.alert("Login Failed", msg);
    } finally {
      setLoading(false);
    }
  };

  // ====================== SEND RESET TOKEN ======================
  const handleSendToken = async () => {
    if (!email.trim()) {
      Alert.alert("Missing Field", "Please enter your registered email.");
      return;
    }
    setLoading(true);
    try {
      await apiService.sendResetToken(email.trim());
      Alert.alert("Success", "Check your email for the reset token.");
      setRecoveryStep(2);
    } catch (error: any) {
      const msg =
        error?.response?.data?.msg || "Failed to send reset instructions";
      Alert.alert("Error", msg);
    } finally {
      setLoading(false);
    }
  };

  // ====================== RESET PASSWORD ======================
  const handleResetPassword = async () => {
    if (!token.trim() || !newPassword.trim()) {
      Alert.alert("Missing Fields", "Please enter the token and new password.");
      return;
    }
    setLoading(true);
    try {
      await apiService.resetPassword(token.trim(), newPassword.trim());
      Alert.alert("Success", "Password updated successfully!");
      setRecoveryStep(0);
      setToken("");
      setNewPassword("");
    } catch (error: any) {
      const msg = error?.response?.data?.msg || "Failed to reset password.";
      Alert.alert("Error", msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      <ScrollView contentContainerStyle={{ flexGrow: 1 }}>
        <ImageBackground
          source={require("../assests/back-ground.jpg")}
          style={styles.background}
          resizeMode="cover"
        >
          <View style={styles.overlay}>
            <Image source={require("../assests/logo.png")} style={styles.logo} />
            <View style={styles.card}>
              {/* LOGIN STEP */}
              {recoveryStep === 0 && (
                <>
                  <Text style={styles.title}>Welcome Back</Text>
                  <Text style={styles.subtitle}>Login to continue</Text>

                  <TextInput
                    style={styles.input}
                    placeholder="Email"
                    placeholderTextColor="#999"
                    value={email}
                    onChangeText={setEmail}
                    keyboardType="email-address"
                    autoCapitalize="none"
                  />

                  {/* Role Picker */}
                  <View style={styles.pickerContainer}>
                    <Picker
                      selectedValue={role}
                      onValueChange={(itemValue) => setRole(itemValue)}
                      style={styles.picker}
                    >
                      <Picker.Item label="Patient" value="patient" />
                      <Picker.Item label="Doctor" value="doctor" />
                    </Picker>
                  </View>

                  <View style={styles.passwordContainer}>
                    <TextInput
                      style={styles.input}
                      placeholder="Password"
                      placeholderTextColor="#999"
                      secureTextEntry={!showPassword}
                      value={password}
                      onChangeText={setPassword}
                    />
                    <TouchableOpacity
                      style={styles.showHideButton}
                      onPress={() => setShowPassword(!showPassword)}
                    >
                      <Text style={styles.showHideText}>
                        {showPassword ? "Hide" : "Show"}
                      </Text>
                    </TouchableOpacity>
                  </View>

                  <TouchableOpacity onPress={() => navigation.navigate("ForgetPassword")}>
                    <Text style={styles.forgotPassword}>Forgot Password?</Text>
                  </TouchableOpacity>

                  <TouchableOpacity style={styles.button} onPress={handleLogin}>
                    {loading ? (
                      <ActivityIndicator color="#fff" />
                    ) : (
                      <Text style={styles.buttonText}>Login</Text>
                    )}
                  </TouchableOpacity>

                  <TouchableOpacity onPress={() => navigation.navigate("Signup")}>
                    <Text style={styles.link}>Don’t have an account? Sign up</Text>
                  </TouchableOpacity>
                </>
              )}

              {/* Password Recovery and Reset Password remain unchanged */}
            </View>
          </View>
        </ImageBackground>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  background: { flex: 1, justifyContent: "center" },
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.35)",
    alignItems: "center",
    justifyContent: "center",
    padding: 20,
  },
  logo: { width: 120, height: 120, marginBottom: 30, borderRadius: 60 },
  card: {
    width: "100%",
    backgroundColor: "rgba(255,255,255,0.95)",
    borderRadius: 20,
    padding: 25,
  },
  title: { fontSize: 28, fontWeight: "bold", marginBottom: 5, textAlign: "center" },
  subtitle: { fontSize: 16, color: "#666", marginBottom: 25, textAlign: "center" },
  input: {
    width: "100%",
    backgroundColor: "#f1f1f1",
    padding: 15,
    marginVertical: 8,
    borderRadius: 12,
    color: "#333",
  },
  pickerContainer: {
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 12,
    marginBottom: 15,
    backgroundColor: "#f1f1f1",
  },
  picker: { height: 50, width: "100%" },
  passwordContainer: { position: "relative", marginBottom: 15 },
  showHideButton: { position: "absolute", right: 15, top: 12 },
  showHideText: { color: "#4CAF50", fontWeight: "600" },
  forgotPassword: { color: "#FF5722", fontSize: 14, textAlign: "right", marginBottom: 15, fontWeight: "500" },
  button: { backgroundColor: "#4CAF50", paddingVertical: 15, borderRadius: 12, marginTop: 10, alignItems: "center" },
  buttonText: { color: "#fff", fontSize: 18, fontWeight: "bold" },
  link: { marginTop: 15, color: "#4CAF50", fontSize: 14, textAlign: "center" },
});
