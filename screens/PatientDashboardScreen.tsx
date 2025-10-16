// screens/PatientDashboardScreen.tsx
import React, { useEffect, useState } from "react";
import { View, Text, TouchableOpacity, StyleSheet, FlatList, Alert, ScrollView } from "react-native";
import { useRole } from "../context/RoleContext";
import { useAppointments } from "../context/AppointmentContext";
import apiService from "../services/apiService";

export default function PatientDashboardScreen({ navigation }) {
  const { role } = useRole();
  const { appointments } = useAppointments();
  const [records, setRecords] = useState<any[]>([]);

  // Fetch medical records for this patient
  useEffect(() => {
    const fetchRecords = async () => {
      if (role !== "patient") return;
      try {
        const token = await apiService.getStoredToken();
        const res = await apiService.api.get("/records", {
          headers: { Authorization: `Bearer ${token}` },
        });
        setRecords(res.data.records || []);
      } catch (err: any) {
        Alert.alert("Error", err.msg || "Failed to fetch medical records.");
      }
    };
    fetchRecords();
  }, [role]);

  // Filter appointments for this patient
  const patientAppointments = appointments.filter(
    (appt) => appt.patient === "You" // Replace with actual patient name/ID from context
  );

  if (!role) {
    return (
      <View style={styles.container}>
        <Text style={styles.title}>Role not set. Please login again.</Text>
      </View>
    );
  }

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>Patient Dashboard</Text>

      <TouchableOpacity onPress={() => navigation.navigate("Appointments")} style={styles.button}>
        <Text style={styles.buttonText}>Book Appointment</Text>
      </TouchableOpacity>

      <TouchableOpacity onPress={() => navigation.navigate("MedicalRecords")} style={styles.button}>
        <Text style={styles.buttonText}>Upload Medical Records</Text>
      </TouchableOpacity>

      <TouchableOpacity onPress={() => navigation.navigate("Prescriptions")} style={styles.button}>
        <Text style={styles.buttonText}>View Prescriptions</Text>
      </TouchableOpacity>

      <TouchableOpacity onPress={() => navigation.navigate("Profile", { role })} style={styles.button}>
        <Text style={styles.buttonText}>Profile</Text>
      </TouchableOpacity>

      <TouchableOpacity onPress={() => navigation.navigate("SymptomChecker")} style={[styles.button, { backgroundColor: "#1E90FF" }]}>
        <Text style={styles.buttonText}>AI Symptom Checker</Text>
      </TouchableOpacity>

      {/* Live Appointments */}
      <Text style={{ marginTop: 20, fontWeight: "bold" }}>Your Appointments:</Text>
      {patientAppointments.length === 0 ? (
        <Text style={{ fontStyle: "italic", marginVertical: 5 }}>No appointments yet.</Text>
      ) : (
        <FlatList
          data={patientAppointments}
          keyExtractor={(item, index) => `${item.doctor}-${index}`}
          renderItem={({ item }) => (
            <View style={styles.apptCard}>
              <Text style={{ fontWeight: "600" }}>Doctor: {item.doctor}</Text>
              <Text>Date: {item.date}</Text>
            </View>
          )}
        />
      )}

      {/* Display fetched medical records */}
      <Text style={{ marginTop: 20, fontWeight: "bold" }}>Your Medical Records:</Text>
      <FlatList
        data={records}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <Text style={{ padding: 8, fontSize: 16 }}>{item.title} - {item.date}</Text>
        )}
        ListEmptyComponent={<Text style={{ marginTop: 10, fontStyle: "italic" }}>No records found.</Text>}
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flexGrow: 1, justifyContent: "flex-start", alignItems: "center", padding: 20, backgroundColor: "#f8f9fa" },
  title: { fontSize: 24, fontWeight: "bold", marginBottom: 20, textAlign: "center" },
  button: { backgroundColor: "#4CAF50", padding: 15, marginVertical: 10, borderRadius: 10, width: "80%" },
  buttonText: { color: "#fff", textAlign: "center", fontWeight: "bold" },
  apptCard: { width: "100%", backgroundColor: "#e0f7fa", padding: 12, borderRadius: 8, marginVertical: 4 },
});
