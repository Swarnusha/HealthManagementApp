import React from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { useRole } from "../context/RoleContext";

export default function PatientDashboardScreen({ navigation }) {
  const { role } = useRole();

  if (!role) {
    return (
      <View style={styles.container}>
        <Text style={styles.title}>Role not set. Please login again.</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Patient Dashboard</Text>

      <TouchableOpacity
        style={styles.button}
        onPress={() => navigation.navigate("Appointments")}
      >
        <Text style={styles.buttonText}>Book Appointment</Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.button}
        onPress={() => navigation.navigate("MedicalRecords")}
      >
        <Text style={styles.buttonText}>Upload Medical Records</Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.button}
        onPress={() => navigation.navigate("Prescriptions")}
      >
        <Text style={styles.buttonText}>View Prescriptions</Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.button}
        onPress={() => navigation.navigate("Profile", { role })}
      >
        <Text style={styles.buttonText}>Profile</Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={[styles.button, { backgroundColor: "#1E90FF" }]}
        onPress={() => navigation.navigate("SymptomChecker")}
      >
        <Text style={styles.buttonText}>AI Symptom Checker</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: "center", justifyContent: "center", padding: 20 },
  title: { fontSize: 24, fontWeight: "bold", marginBottom: 20, textAlign: "center" },
  button: { backgroundColor: "#4CAF50", padding: 15, marginVertical: 8, borderRadius: 10, width: "80%", alignItems: "center" },
  buttonText: { color: "#fff", fontWeight: "bold", fontSize: 16 },
});
