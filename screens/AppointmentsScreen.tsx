// screens/AppointmentsScreen.tsx
import React, { useState } from "react";
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert, ScrollView, KeyboardAvoidingView, Platform } from "react-native";
import { useRole } from "../context/RoleContext";
import { useAppointments } from "../context/AppointmentContext";

export default function AppointmentsScreen() {
  const { role } = useRole();
  const { appointments, addAppointment } = useAppointments();

  const [doctor, setDoctor] = useState("");
  const [date, setDate] = useState("");

  const handleBook = () => {
    if (!doctor || !date) {
      Alert.alert("Error", "Please fill all fields.");
      return;
    }
    addAppointment({ patient: "You", doctor, date });
    Alert.alert("Success", `Appointment booked with Dr. ${doctor} on ${date}`);
    setDoctor("");
    setDate("");
  };

  // For doctors: show only their appointments
  const doctorAppointments = appointments.filter(
    (appt) => appt.doctor === "Dr. Smith" // Replace with actual doctor username
  );

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView contentContainerStyle={styles.container}>
        <Text style={styles.title}>
          {role === "doctor" ? "Appointments" : "Book Appointment"}
        </Text>

        {role === "patient" ? (
          <>
            <TextInput
              placeholder="Doctor's Name"
              style={styles.input}
              value={doctor}
              onChangeText={setDoctor}
            />
            <TextInput
              placeholder="Date (YYYY-MM-DD)"
              style={styles.input}
              value={date}
              onChangeText={setDate}
            />
            <TouchableOpacity style={styles.button} onPress={handleBook}>
              <Text style={styles.buttonText}>Book Appointment</Text>
            </TouchableOpacity>
          </>
        ) : (
          <>
            {doctorAppointments.length === 0 ? (
              <Text>No appointments yet.</Text>
            ) : (
              doctorAppointments.map((appt, index) => (
                <View key={index} style={styles.apptCard}>
                  <Text style={styles.apptText}>
                    Patient: {appt.patient} {"\n"}
                    Date: {appt.date}
                  </Text>
                </View>
              ))
            )}
          </>
        )}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flexGrow: 1, justifyContent: "center", alignItems: "center", padding: 20 },
  title: { fontSize: 22, fontWeight: "bold", marginBottom: 20 },
  input: {
    width: "100%",
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 10,
    padding: 12,
    marginVertical: 10,
  },
  button: {
    backgroundColor: "#4CAF50",
    padding: 15,
    borderRadius: 10,
    marginTop: 10,
    width: "100%",
  },
  buttonText: { color: "#fff", textAlign: "center", fontWeight: "bold" },
  apptCard: {
    width: "100%",
    backgroundColor: "#f1f1f1",
    padding: 15,
    borderRadius: 12,
    marginVertical: 8,
  },
  apptText: { fontSize: 16, color: "#333" },
});
