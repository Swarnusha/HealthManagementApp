import React, { useState } from "react";
import { View, StyleSheet } from "react-native";
import VoiceInput from "../components/VoiceInput";
import VoiceOutput from "../components/VoiceOutput";

export default function VoiceScreen() {
  const [advice, setAdvice] = useState("");

  return (
    <View style={styles.container}>
      <VoiceInput onResult={setAdvice} />
      <VoiceOutput text={advice} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    padding: 20,
  },
});
