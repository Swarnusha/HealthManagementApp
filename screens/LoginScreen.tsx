// screens/LoginScreen.tsx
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
import { useRole } from "../context/RoleContext";
import apiService from "../services/apiService";

export default function LoginScreen({ navigation }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const [recoveryStep, setRecoveryStep] = useState<1 | 2 | 0>(0); 
  // 0 = login, 1 = enter email, 2 = enter token + new password
  const [token, setToken] = useState("");
  const [newPassword, setNewPassword] = useState("");

  const { setRole: setGlobalRole } = useRole();

  useEffect(() => {
    const autoLogin = async () => {
      const storedUser = await apiService.getStoredUser();
      if (storedUser?.user) {
        setGlobalRole(storedUser.user.role);
        navigation.replace(
          storedUser.user.role === "doctor" ? "DoctorDashboard" : "PatientDashboard"
        );
      }
    };
    autoLogin();
  }, []);

  // ✅ Login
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
      const { user } = await apiService.loginUser({ email, password });
      setGlobalRole(user.role);
      Alert.alert("Success", `Welcome ${user.name}!`);
      navigation.replace(user.role === "doctor" ? "DoctorDashboard" : "PatientDashboard");
    } catch (error: any) {
      Alert.alert("Login Failed", error.msg || "Invalid credentials or server error");
    } finally {
      setLoading(false);
    }
  };

  // ✅ Send password reset token
  const handleSendToken = async () => {
    if (!email.trim()) {
      Alert.alert("Missing Field", "Please enter your registered email.");
      return;
    }
    setLoading(true);
    try {
      await apiService.sendResetToken(email);
      Alert.alert("Success", "Check your email for the reset token.");
      setRecoveryStep(2);
    } catch (error: any) {
      Alert.alert("Error", error.msg || "Failed to send reset instructions.");
    } finally {
      setLoading(false);
    }
  };

  // ✅ Reset password
  const handleResetPassword = async () => {
    if (!token.trim() || !newPassword.trim()) {
      Alert.alert("Missing Fields", "Please enter the token and new password.");
      return;
    }
    setLoading(true);
    try {
      await apiService.resetPassword(token, newPassword);
      Alert.alert("Success", "Password updated successfully!");
      setRecoveryStep(0);
      setToken("");
      setNewPassword("");
    } catch (error: any) {
      Alert.alert("Error", error.msg || "Failed to reset password.");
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
                  <TouchableOpacity onPress={() => setShowPassword(!showPassword)}>
                    <Text style={styles.showPassword}>
                      {showPassword ? "Hide" : "Show"} Password
                    </Text>
                  </TouchableOpacity>
                  <TouchableOpacity onPress={() => setRecoveryStep(1)}>
                    <Text style={styles.forgotPassword}>Forgot Password?</Text>
                  </TouchableOpacity>
                  <TouchableOpacity style={styles.button} onPress={handleLogin} disabled={loading}>
                    {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>Login</Text>}
                  </TouchableOpacity>
                  <TouchableOpacity onPress={() => navigation.navigate("Signup")}>
                    <Text style={styles.link}>Don’t have an account? Sign up</Text>
                  </TouchableOpacity>
                </>
              )}

              {recoveryStep === 1 && (
                <>
                  <Text style={styles.title}>Password Recovery</Text>
                  <Text style={styles.subtitle}>Enter your registered email</Text>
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
                  <TouchableOpacity style={styles.button} onPress={handleSendToken} disabled={loading}>
                    {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>Send Reset Token</Text>}
                  </TouchableOpacity>
                  <TouchableOpacity onPress={() => setRecoveryStep(0)}>
                    <Text style={styles.link}>Back to Login</Text>
                  </TouchableOpacity>
                </>
              )}

              {recoveryStep === 2 && (
                <>
                  <Text style={styles.title}>Reset Password</Text>
                  <Text style={styles.subtitle}>Enter token and new password</Text>
                  <TextInput
                    style={styles.input}
                    placeholder="Reset Token"
                    placeholderTextColor="#999"
                    value={token}
                    onChangeText={setToken}
                    editable={!loading}
                  />
                  <TextInput
                    style={styles.input}
                    placeholder="New Password"
                    placeholderTextColor="#999"
                    secureTextEntry
                    value={newPassword}
                    onChangeText={setNewPassword}
                    editable={!loading}
                  />
                  <TouchableOpacity style={styles.button} onPress={handleResetPassword} disabled={loading}>
                    {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>Reset Password</Text>}
                  </TouchableOpacity>
                  <TouchableOpacity onPress={() => setRecoveryStep(0)}>
                    <Text style={styles.link}>Back to Login</Text>
                  </TouchableOpacity>
                </>
              )}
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
