// screens/AdviceScreen.tsx
import React, { useState } from "react";
import { View, Text, Button, ActivityIndicator, Alert, StyleSheet } from "react-native";
import { fetchAIAdvice } from "../services/aiService";

export default function AdviceScreen() {
  const [loading, setLoading] = useState(false);
  const [advice, setAdvice] = useState<string | null>(null);

  const handleGetAdvice = async () => {
    setLoading(true);
    setAdvice(null);

    try {
      const result = await fetchAIAdvice("Give me some health advice.");
      setAdvice(result);

      // Show alert if quota exceeded
      if (result.includes("temporarily unavailable due to quota")) {
        Alert.alert(
          "AI Service Unavailable",
          "The AI service has reached its quota limit. Please try again later.",
          [{ text: "OK" }]
        );
      }

    } catch (error) {
      console.error(error);
      Alert.alert(
        "Error",
        "An unexpected error occurred while fetching AI advice.",
        [{ text: "OK" }]
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <Button title="Get AI Advice" onPress={handleGetAdvice} />
      {loading && <ActivityIndicator size="large" style={styles.loader} />}
      {advice && <Text style={styles.adviceText}>{advice}</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: "center", alignItems: "center", padding: 20 },
  loader: { marginVertical: 20 },
  adviceText: { marginTop: 20, fontSize: 16, textAlign: "center" },
});
