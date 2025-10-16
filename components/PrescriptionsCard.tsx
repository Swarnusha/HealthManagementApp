import React, { useState } from "react";
import { View, Text, TouchableOpacity, StyleSheet, Alert } from "react-native";
import * as DocumentPicker from "expo-document-picker";

export default function PrescriptionsScreen() {
  const [file, setFile] = useState<any>(null);

  const handleUpload = async () => {
    const result = await DocumentPicker.getDocumentAsync({ type: "application/pdf" });
    if (!result.canceled) {
      setFile(result.assets[0]);
      Alert.alert("Uploaded", `Prescription: ${result.assets[0].name}`);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Upload Prescription</Text>
      <TouchableOpacity style={styles.button} onPress={handleUpload}>
        <Text style={styles.buttonText}>Choose File</Text>
      </TouchableOpacity>
      {file && <Text style={{ marginTop: 10 }}>Uploaded: {file.name}</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: "center", alignItems: "center", padding: 20 },
  title: { fontSize: 22, fontWeight: "bold", marginBottom: 20 },
  button: { backgroundColor: "#4CAF50", padding: 15, borderRadius: 10, marginTop: 10, width: "100%" },
  buttonText: { color: "#fff", textAlign: "center", fontWeight: "bold" },
});
