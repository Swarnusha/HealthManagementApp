import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Alert,
  ActivityIndicator,
} from "react-native";
import apiService from "../services/apiService";

export default function SymptomCheckerScreen() {
  const [symptoms, setSymptoms] = useState("");
  const [advice, setAdvice] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);

  const handleCheckSymptoms = async () => {
    if (!symptoms.trim()) {
      Alert.alert("Input required", "Please enter your symptoms.");
      return;
    }

    setLoading(true);
    setAdvice([]);

    try {
      const data = await apiService.sendSymptomAdvice(symptoms);
      if (data.advice && Array.isArray(data.advice)) {
        setAdvice(data.advice);
      } else {
        setAdvice(["No advice available for these symptoms."]);
      }
    } catch (error) {
      console.error(error);
      Alert.alert("Error", "Failed to get symptom advice.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>AI Symptom Checker</Text>

      <TextInput
        style={styles.input}
        placeholder="Enter your symptoms, e.g., cold, cough"
        value={symptoms}
        onChangeText={setSymptoms}
      />

      <TouchableOpacity
        style={styles.button}
        onPress={handleCheckSymptoms}
        disabled={loading}
      >
        <Text style={styles.buttonText}>
          {loading ? "Checking..." : "Check Symptoms"}
        </Text>
      </TouchableOpacity>

      {loading && <ActivityIndicator size="large" color="#4CAF50" style={{ marginTop: 20 }} />}

      {advice.length > 0 && (
        <View style={styles.adviceContainer}>
          <Text style={styles.adviceTitle}>Advice:</Text>
          {advice.map((item, index) => (
            <Text key={index} style={styles.adviceText}>• {item}</Text>
          ))}
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    alignItems: "center",
    padding: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: "bold",
    marginVertical: 20,
  },
  input: {
    width: "100%",
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 10,
    padding: 12,
    fontSize: 16,
    marginBottom: 15,
  },
  button: {
    backgroundColor: "#4CAF50",
    padding: 15,
    borderRadius: 10,
    width: "80%",
    alignItems: "center",
    marginBottom: 20,
  },
  buttonText: {
    color: "#fff",
    fontWeight: "bold",
    fontSize: 16,
  },
  adviceContainer: {
    width: "100%",
    marginTop: 20,
    padding: 15,
    backgroundColor: "#f4f4f4",
    borderRadius: 10,
  },
  adviceTitle: {
    fontSize: 18,
    fontWeight: "bold",
    marginBottom: 10,
  },
  adviceText: {
    fontSize: 16,
    marginBottom: 5,
  },
});
