// screens/SymptomCheckerScreen.tsx
import React, { useState } from "react";
import { View, Text, TextInput, StyleSheet, ScrollView, ActivityIndicator, Alert } from "react-native";
import CustomButton from "../components/CustomButton"; 
import { primary, grayLight, lightGreen } from "../constants/colors";
import { getHealthAdvice } from "../services/aiService";

export default function SymptomCheckerScreen() {
  const [symptoms, setSymptoms] = useState("");
  const [advice, setAdvice] = useState("");
  const [loading, setLoading] = useState(false);

  const handleCheckSymptoms = async () => {
    if (!symptoms.trim()) {
      Alert.alert("Input Required", "Please enter your symptoms");
      return;
    }
    if (symptoms.length > 500) {
      Alert.alert("Too Long", "Please enter fewer than 500 characters.");
      return;
    }

    setLoading(true);
    setAdvice("");

    try {
      const prompt = `I am experiencing the following symptoms: ${symptoms}. Please provide health advice and suggestions.`;
      const result = await getHealthAdvice(prompt);
      setAdvice(result);
    } catch (error) {
      Alert.alert("Error", "Failed to get AI advice. Please try again.");
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleClear = () => {
    setSymptoms("");
    setAdvice("");
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>AI Symptom Checker</Text>

      <TextInput
        style={styles.input}
        placeholder="Enter your symptoms..."
        multiline
        numberOfLines={4}
        value={symptoms}
        onChangeText={setSymptoms}
      />

      <CustomButton
        title={loading ? "Loading..." : "Get Advice"}
        onPress={handleCheckSymptoms}
        disabled={loading}
      />

      <CustomButton
        title="Clear"
        onPress={handleClear}
        disabled={loading || (!symptoms && !advice)}
        style={{ marginTop: 10, backgroundColor: "#f44336" }}
      />

      {loading && <ActivityIndicator size="large" color={primary} style={{ marginTop: 15 }} />}

      {advice ? (
        <View style={styles.adviceContainer}>
          <Text style={styles.adviceTitle}>AI Health Advice:</Text>
          <ScrollView style={{ maxHeight: 300 }}>
            <Text style={styles.adviceText}>{advice}</Text>
          </ScrollView>
          <Text style={styles.disclaimer}>
            This advice is AI-generated and not a substitute for professional medical consultation.
          </Text>
        </View>
      ) : null}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 20,
    flexGrow: 1,
    backgroundColor: "#fff",
  },
  title: {
    fontSize: 24,
    fontWeight: "bold",
    marginBottom: 20,
    color: primary,
    textAlign: "center",
  },
  input: {
    backgroundColor: grayLight || "#f1f1f1",
    padding: 15,
    borderRadius: 12,
    marginBottom: 15,
    textAlignVertical: "top",
  },
  adviceContainer: {
    marginTop: 20,
    backgroundColor: lightGreen || "#e8f5e9",
    padding: 15,
    borderRadius: 12,
  },
  adviceTitle: {
    fontWeight: "bold",
    marginBottom: 5,
  },
  adviceText: {
    color: "#333",
  },
  disclaimer: {
    fontSize: 12,
    color: "#888",
    marginTop: 10,
    fontStyle: "italic",
  },
});
