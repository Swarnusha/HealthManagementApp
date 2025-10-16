// screens/SignupScreen.tsx
import React, { useState } from "react";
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
import { Picker } from "@react-native-picker/picker";
import { useRole } from "../context/RoleContext";
import apiService from "../services/apiService";

export default function SignupScreen({ navigation }) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [role, setRole] = useState("");
  const [loading, setLoading] = useState(false);

  const { setRole: setGlobalRole } = useRole();

  const handleSignup = async () => {
    if (!name.trim() || !email.trim() || !password || !confirmPassword || !role) {
      Alert.alert("Missing Fields", "Please fill all fields and select your role");
      return;
    }
    if (password !== confirmPassword) {
      Alert.alert("Password Error", "Passwords do not match");
      return;
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      Alert.alert("Invalid Email", "Please enter a valid email address");
      return;
    }
    if (password.length < 6) {
      Alert.alert("Weak Password", "Password must be at least 6 characters");
      return;
    }

    setLoading(true);
    try {
      // Register user and get JWT token + user info
      const { user, token } = await apiService.registerUser({ name, email, password, role });

      // Store token in AsyncStorage
      await apiService.storeToken(token);

      // Update global role
      setGlobalRole(user.role);

      Alert.alert("Success", "Account created successfully!");

      // Navigate to dashboard based on role
      navigation.replace(
        user.role === "doctor" ? "DoctorDashboard" : "PatientDashboard"
      );
    } catch (error: any) {
      Alert.alert("Error", error.msg || "Something went wrong. Try again.");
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
              <Text style={styles.title}>Create Account</Text>
              <Text style={styles.subtitle}>Sign up to get started</Text>

              <TextInput
                style={styles.input}
                placeholder="Full Name"
                placeholderTextColor="#999"
                value={name}
                onChangeText={setName}
                editable={!loading}
              />
              <TextInput
                style={styles.input}
                placeholder="Email"
                placeholderTextColor="#999"
                value={email}
                onChangeText={setEmail}
                keyboardType="email-address"
                autoCapitalize="none"
                editable={!loading}
              />
              <TextInput
                style={styles.input}
                placeholder="Password"
                placeholderTextColor="#999"
                secureTextEntry={!showPassword}
                value={password}
                onChangeText={setPassword}
                editable={!loading}
              />
              <TextInput
                style={styles.input}
                placeholder="Confirm Password"
                placeholderTextColor="#999"
                secureTextEntry={!showPassword}
                value={confirmPassword}
                onChangeText={setConfirmPassword}
                editable={!loading}
              />

              <TouchableOpacity onPress={() => setShowPassword(!showPassword)}>
                <Text style={styles.showPassword}>
                  {showPassword ? "Hide" : "Show"} Password
                </Text>
              </TouchableOpacity>

              <View style={[styles.input, { padding: 0 }]}>
                <Picker
                  selectedValue={role}
                  onValueChange={(itemValue) => setRole(itemValue)}
                  style={{ color: role ? "#000" : "#999" }}
                  enabled={!loading}
                >
                  <Picker.Item label="Select Role" value="" />
                  <Picker.Item label="Doctor" value="doctor" />
                  <Picker.Item label="Patient" value="patient" />
                </Picker>
              </View>

              <TouchableOpacity
                style={styles.button}
                onPress={handleSignup}
                disabled={loading}
              >
                {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>Sign Up</Text>}
              </TouchableOpacity>

              <TouchableOpacity onPress={() => navigation.navigate("Login")}>
                <Text style={styles.link}>Already have an account? Login</Text>
              </TouchableOpacity>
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
  showPassword: {
    color: "#4CAF50",
    alignSelf: "flex-end",
    marginBottom: 5,
    fontWeight: "600",
  },
  forgotPassword: {
    color: "#FF5722",
    fontSize: 14,
    textAlign: "right",
    marginBottom: 15,
    fontWeight: "500",
  },
  button: {
    backgroundColor: "#4CAF50",
    paddingVertical: 15,
    borderRadius: 12,
    marginTop: 10,
    alignItems: "center",
  },
  buttonText: { color: "#fff", fontSize: 18, fontWeight: "bold" },
  link: { marginTop: 15, color: "#4CAF50", fontSize: 14, textAlign: "center" },
});

// --- styles remain same as your current SignupScreen ---
