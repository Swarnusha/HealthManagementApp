import React, { useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ScrollView,
  Platform,
} from "react-native";
import * as DocumentPicker from "expo-document-picker";
import * as FileSystem from "expo-file-system";
import * as Sharing from "expo-sharing";
import { useRole } from "../context/RoleContext";

export default function MedicalRecordsScreen() {
  const { role } = useRole();
  const [file, setFile] = useState<any>(null);

  const handleFileAction = async () => {
    if (role === "patient") {
      try {
        const result = await DocumentPicker.getDocumentAsync({
          type: "*/*",
          copyToCacheDirectory: true,
        });

        if (result.type === "cancel") {
          Alert.alert("Cancelled", "No file selected");
          return;
        }

        setFile(result);
        Alert.alert("Success", "Medical record uploaded!");
      } catch (error) {
        Alert.alert("Error", "Something went wrong while picking the document.");
      }
    } else {
      try {
        const fileUri = FileSystem.cacheDirectory + "sample_medical_record.pdf";
        const downloadUrl =
          "https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf";

        const downloadResult = await FileSystem.downloadAsync(downloadUrl, fileUri);

        if (Platform.OS === "web") {
          // On web, we can’t use expo-sharing, so just show the download URL
          Alert.alert("Downloaded", `File available at: ${downloadResult.uri}`);
        } else {
          if (!(await Sharing.isAvailableAsync())) {
            Alert.alert("Error", "Sharing not available on this device.");
            return;
          }
          await Sharing.shareAsync(downloadResult.uri);
        }
      } catch (error) {
        Alert.alert("Error", "Failed to download file.");
        console.error(error);
      }
    }
  };

  if (!role) {
    return (
      <View style={styles.container}>
        <Text style={styles.title}>Role not set. Please login again.</Text>
      </View>
    );
  }

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>
        {role === "patient" ? "Upload Medical Records" : "Download Medical Records"}
      </Text>

      <TouchableOpacity style={styles.button} onPress={handleFileAction}>
        <Text style={styles.buttonText}>
          {role === "patient" ? "Upload File" : "Download File"}
        </Text>
      </TouchableOpacity>

      {file && (
        <Text style={styles.fileText}>📂 File: {file.name || "Unnamed file"}</Text>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  title: { fontSize: 22, fontWeight: "bold", marginBottom: 20 },
  button: {
    backgroundColor: "#4CAF50",
    padding: 15,
    borderRadius: 12,
    marginTop: 10,
    width: "80%",
    alignItems: "center",
  },
  buttonText: { color: "#fff", fontWeight: "bold", fontSize: 16 },
  fileText: { marginTop: 10, color: "#333", textAlign: "center" },
});
