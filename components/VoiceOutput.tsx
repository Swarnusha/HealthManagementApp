// components/VoiceOutput.tsx
import React, { useEffect } from "react";
import { View, Text } from "react-native";
import * as Speech from "expo-speech";

interface VoiceOutputProps {
  text: string;
}

export default function VoiceOutput({ text }: VoiceOutputProps) {
  useEffect(() => {
    if (text) {
      // Stop any ongoing speech before starting new
      Speech.stop();
      Speech.speak(text, { rate: 1.0, pitch: 1.0 });
    }
  }, [text]);

  if (!text) return null; // Hide component if no text

  return (
    <View style={{ alignItems: "center", marginTop: 10, paddingHorizontal: 10 }}>
      <Text style={{ fontSize: 18, color: "#333", textAlign: "center" }}>{text}</Text>
    </View>
  );
}
