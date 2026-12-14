import React, { useState, useEffect } from "react";
import { View, Text, TextInput, Button, StyleSheet, Alert, Linking, Platform } from "react-native";
import axios from "axios";

const API_URL = "http://192.168.43.252:5000";

export default function ResetPasswordScreen({ route, navigation }) {
  const [link, setLink] = useState(route.params?.link || "");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchLink = async () => {
      if (!link && Platform.OS !== "web") {
        const initialLink = await Linking.getInitialURL();
        if (initialLink) setLink(initialLink);
      }
    };
    fetchLink();
  }, []);

  const handleReset = async () => {
    if (!password || !confirmPassword) return Alert.alert("Error", "Please fill all fields");
    if (password !== confirmPassword) return Alert.alert("Error", "Passwords do not match");
    if (!link) return Alert.alert("Error", "Invalid or missing reset link");

    const token = link.split("/reset-password/")[1];

    setLoading(true);
    try {
      const res = await axios.post(`${API_URL}/api/auth/reset-password/${token}`, { password });
      Alert.alert("Success", res.data.msg, [
        { text: "OK", onPress: () => navigation.navigate("Login") },
      ]);
    } catch (err) {
      console.error(err);
      Alert.alert("Error", "Failed to reset password");
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Reset Password</Text>
      <TextInput style={styles.input} placeholder="New Password" secureTextEntry value={password} onChangeText={setPassword} />
      <TextInput style={styles.input} placeholder="Confirm Password" secureTextEntry value={confirmPassword} onChangeText={setConfirmPassword} />
      <Button title={loading ? "Resetting..." : "Reset Password"} onPress={handleReset} disabled={loading} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: "center", padding: 20, backgroundColor: "#fff" },
  title: { fontSize: 24, fontWeight: "bold", marginBottom: 20, textAlign: "center" },
  input: { borderWidth: 1, borderColor: "#ccc", padding: 10, marginBottom: 15, borderRadius: 5 },
});
