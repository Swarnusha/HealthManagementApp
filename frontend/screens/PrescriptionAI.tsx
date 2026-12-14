import React, { useState } from "react";
import { View, Text, TextInput, TouchableOpacity, StyleSheet, ScrollView, ActivityIndicator, Alert } from "react-native";
import { getPrescriptionRecommendations } from "../services/aiService";

export default function PrescriptionAI() {
  const [info, setInfo] = useState("");
  const [recommendation, setRecommendation] = useState("");
  const [loading, setLoading] = useState(false);

  const handleGetRecommendation = async () => {
    if (!info.trim()) {
      Alert.alert("Please enter patient info or symptoms");
      return;
    }
    setLoading(true);
    try {
      const result = await getPrescriptionRecommendations(info);
      setRecommendation(result);
    } catch (e) {
      Alert.alert("Error", "Failed to get prescription recommendation");
    }
    setLoading(false);
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>Prescription AI</Text>
      <TextInput
        style={styles.input}
        placeholder="Enter patient info / symptoms"
        multiline
        numberOfLines={4}
        value={info}
        onChangeText={setInfo}
      />
      <TouchableOpacity style={styles.button} onPress={handleGetRecommendation}>
        {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>Get Recommendation</Text>}
      </TouchableOpacity>

      {recommendation ? (
        <View style={styles.adviceContainer}>
          <Text style={styles.adviceTitle}>AI Prescription Recommendation:</Text>
          <Text style={styles.adviceText}>{recommendation}</Text>
        </View>
      ) : null}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 20 },
  title: { fontSize: 24, fontWeight: "bold", marginBottom: 20, textAlign: "center" },
  input: { backgroundColor: "#f1f1f1", padding: 15, borderRadius: 12, marginBottom: 15, textAlignVertical: "top" },
  button: { backgroundColor: "#4CAF50", padding: 15, borderRadius: 12, alignItems: "center" },
  buttonText: { color: "#fff", fontWeight: "bold" },
  adviceContainer: { marginTop: 20, backgroundColor: "#e8f5e9", padding: 15, borderRadius: 12 },
  adviceTitle: { fontWeight: "bold", marginBottom: 5 },
  adviceText: { color: "#333" },
});
