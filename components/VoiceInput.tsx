// components/VoiceInput.tsx
import React, { useState } from "react";
import { View, Button, Text, ActivityIndicator, Alert } from "react-native";
import { Audio } from "expo-av";
import axios from "axios";

interface VoiceInputProps {
  onResult: (text: string) => void;
}

export default function VoiceInput({ onResult }: VoiceInputProps) {
  const [recording, setRecording] = useState<Audio.Recording | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const startRecording = async () => {
    try {
      const { status } = await Audio.requestPermissionsAsync();
      if (status !== "granted") {
        Alert.alert("Permission Required", "Microphone access is required to record audio.");
        return;
      }

      await Audio.setAudioModeAsync({
        allowsRecordingIOS: true,
        playsInSilentModeIOS: true,
      });

      const { recording } = await Audio.Recording.createAsync(
        Audio.RecordingOptionsPresets.HIGH_QUALITY
      );

      setRecording(recording);
      console.log("🔴 Recording started");
    } catch (err) {
      console.error("Failed to start recording:", err);
      Alert.alert("Error", "Could not start recording.");
    }
  };

  const stopRecording = async () => {
    if (!recording) return;

    console.log("🟢 Stopping recording...");
    try {
      await recording.stopAndUnloadAsync();

      const uri = recording.getURI();
      console.log("🎧 File saved at:", uri);

      setRecording(null);

      if (uri) {
        await sendAudio(uri);
      }
    } catch (err) {
      console.error("Failed to stop recording:", err);
      Alert.alert("Error", "Could not stop recording properly.");
    }
  };

  const sendAudio = async (uri: string) => {
    try {
      setIsLoading(true);

      const formData = new FormData();
      formData.append("file", {
        uri,
        name: "voice.mp3",
        type: "audio/mpeg",
      } as any);

      const response = await axios.post(
        "http://192.168.43.252:5000/api/voice", // replace with your backend
        formData,
        { headers: { "Content-Type": "multipart/form-data" } }
      );

      onResult(response.data.advice);
    } catch (error) {
      console.error("❌ Error sending audio:", error);
      Alert.alert("Error", "Failed to send audio. Try again.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <View style={{ alignItems: "center", marginVertical: 20 }}>
      {recording ? (
        <Button title="Stop Recording" onPress={stopRecording} color="red" />
      ) : (
        <Button title="Start Recording" onPress={startRecording} />
      )}
      <Text style={{ marginTop: 10 }}>
        {recording ? "Recording..." : "Press the button to record"}
      </Text>
      {isLoading && <ActivityIndicator size="large" color="#0000ff" style={{ marginTop: 15 }} />}
    </View>
  );
}
