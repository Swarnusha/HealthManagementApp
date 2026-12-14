import React, { useState } from "react";
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert } from "react-native";

export default function AppointmentsScreen() {
  const [doctor, setDoctor] = useState("");
  const [date, setDate] = useState("");

  const handleBook = () => {
    if (!doctor || !date) {
      Alert.alert("Error", "Please fill all fields.");
      return;
    }
    Alert.alert("Success", `Appointment booked with Dr. ${doctor} on ${date}`);
    setDoctor("");
    setDate("");
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Book Appointment</Text>
      <TextInput placeholder="Doctor's Name" style={styles.input} value={doctor} onChangeText={setDoctor} />
      <TextInput placeholder="Date (YYYY-MM-DD)" style={styles.input} value={date} onChangeText={setDate} />
      <TouchableOpacity style={styles.button} onPress={handleBook}>
        <Text style={styles.buttonText}>Book Appointment</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: "center", alignItems: "center", padding: 20 },
  title: { fontSize: 22, fontWeight: "bold", marginBottom: 20 },
  input: {
    width: "100%",
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 10,
    padding: 12,
    marginVertical: 10,
  },
  button: { backgroundColor: "#4CAF50", padding: 15, borderRadius: 10, marginTop: 10, width: "100%" },
  buttonText: { color: "#fff", textAlign: "center", fontWeight: "bold" },
});
