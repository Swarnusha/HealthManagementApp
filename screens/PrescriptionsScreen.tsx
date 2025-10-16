
// screens/PrescriptionsScreen.tsx
import React from "react";
import { ScrollView, Text, TouchableOpacity, Alert, StyleSheet } from "react-native";
import { useRole } from "../context/RoleContext";

export default function PrescriptionsScreen() {
  const { role } = useRole(); // get role globally

  const prescriptions = [
    { doctor: "Smith", date: "2025-09-15" },
    { doctor: "John", date: "2025-09-20" },
  ];

  const handleAction = (p: any) => {
    if (role === "patient") {
      Alert.alert("Prescription", `Viewing/Downloading prescription from Dr. ${p.doctor}`);
    } else {
      Alert.alert("Upload Prescription", `Uploading prescription for patient from Dr. ${p.doctor}`);
    }
  };

  if (!role) {
    return (
      <ScrollView contentContainerStyle={styles.container}>
        <Text style={styles.title}>Role not set. Please login again.</Text>
      </ScrollView>
    );
  }

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>
        {role === "patient" ? "Your Prescriptions" : "Upload Prescriptions"}
      </Text>

      {prescriptions.map((p, idx) => (
        <TouchableOpacity
          key={idx}
          style={styles.prescriptionCard}
          onPress={() => handleAction(p)}
        >
          <Text>Doctor: {p.doctor}</Text>
          <Text>Date: {p.date}</Text>
          <Text style={styles.uploadText}>
            {role === "patient" ? "View / Download" : "Upload"}
          </Text>
        </TouchableOpacity>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    padding: 20,
  },
  title: {
    fontSize: 22,
    fontWeight: "bold",
    marginBottom: 20,
    textAlign: "center",
  },
  prescriptionCard: {
    backgroundColor: "#f1f1f1",
    padding: 15,
    borderRadius: 12,
    marginBottom: 10,
  },
  uploadText: {
    color: "#4CAF50",
    fontWeight: "bold",
    marginTop: 5,
  },
});
