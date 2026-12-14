import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ImageBackground,
  ActivityIndicator,
  Alert,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import apiService from "../services/apiService";

export default function ForgetPasswordScreen({ navigation }: any) {
  const [step, setStep] = useState<1 | 2>(1);
  const [email, setEmail] = useState("");
  const [token, setToken] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [loading, setLoading] = useState(false);

  // ✅ Step 1: Send reset token
  const handleSendToken = async () => {
    if (!email.trim()) {
      Alert.alert("Missing Field", "Please enter your registered email.");
      return;
    }
    setLoading(true);
    try {
      await apiService.sendResetToken(email.trim());
      Alert.alert("Success", "Check your email for the reset link or token.");
      setStep(2);
    } catch (error: any) {
      const msg =
        error?.response?.data?.msg || "Failed to send reset instructions.";
      Alert.alert("Error", msg);
    } finally {
      setLoading(false);
    }
  };

  // ✅ Step 2: Reset password
  const handleResetPassword = async () => {
    if (!token.trim() || !newPassword.trim()) {
      Alert.alert("Missing Fields", "Please enter the token and new password.");
      return;
    }
    setLoading(true);
    try {
      await apiService.resetPassword(token.trim(), newPassword.trim());
      Alert.alert("Success", "Password updated successfully!");
      navigation.replace("Login"); // Redirect to login screen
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
            <View style={styles.card}>
              <Text style={styles.title}>
                {step === 1 ? "Forgot Password?" : "Reset Password"}
              </Text>
              <Text style={styles.subtitle}>
                {step === 1
                  ? "Enter your registered email to receive a reset link."
                  : "Enter the token and your new password below."}
              </Text>

              {step === 1 ? (
                <>
                  <TextInput
                    style={styles.input}
                    placeholder="Email"
                    placeholderTextColor="#999"
                    keyboardType="email-address"
                    autoCapitalize="none"
                    value={email}
                    onChangeText={setEmail}
                  />
                  <TouchableOpacity
                    style={styles.button}
                    onPress={handleSendToken}
                    disabled={loading}
                  >
                    {loading ? (
                      <ActivityIndicator color="#fff" />
                    ) : (
                      <Text style={styles.buttonText}>Send Reset Link</Text>
                    )}
                  </TouchableOpacity>
                </>
              ) : (
                <>
                  <TextInput
                    style={styles.input}
                    placeholder="Reset Token"
                    placeholderTextColor="#999"
                    value={token}
                    onChangeText={setToken}
                  />
                  <TextInput
                    style={styles.input}
                    placeholder="New Password"
                    placeholderTextColor="#999"
                    secureTextEntry
                    value={newPassword}
                    onChangeText={setNewPassword}
                  />
                  <TouchableOpacity
                    style={styles.button}
                    onPress={handleResetPassword}
                    disabled={loading}
                  >
                    {loading ? (
                      <ActivityIndicator color="#fff" />
                    ) : (
                      <Text style={styles.buttonText}>Reset Password</Text>
                    )}
                  </TouchableOpacity>
                </>
              )}

              <TouchableOpacity onPress={() => navigation.navigate("Login")}>
                <Text style={styles.link}>Back to Login</Text>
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
  card: {
    width: "100%",
    backgroundColor: "rgba(255,255,255,0.95)",
    borderRadius: 20,
    padding: 25,
  },
  title: {
    fontSize: 26,
    fontWeight: "bold",
    textAlign: "center",
    marginBottom: 10,
  },
  subtitle: {
    fontSize: 15,
    color: "#666",
    textAlign: "center",
    marginBottom: 20,
  },
  input: {
    width: "100%",
    backgroundColor: "#f1f1f1",
    padding: 15,
    borderRadius: 12,
    color: "#333",
    marginBottom: 12,
  },
  button: {
    backgroundColor: "#4CAF50",
    paddingVertical: 15,
    borderRadius: 12,
    marginTop: 10,
    alignItems: "center",
  },
  buttonText: { color: "#fff", fontSize: 18, fontWeight: "bold" },
  link: {
    marginTop: 15,
    color: "#4CAF50",
    fontSize: 14,
    textAlign: "center",
  },
});
