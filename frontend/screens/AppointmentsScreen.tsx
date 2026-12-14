import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  Alert,
} from "react-native";
import { Picker } from "@react-native-picker/picker";
import ApiService from "../services/apiService";

const AppointmentScreen = ({ navigation }) => {
  const [doctors, setDoctors] = useState<any[]>([]);
  const [selectedDoctor, setSelectedDoctor] = useState("");
  const [date, setDate] = useState(""); // YYYY-MM-DD
  const [time, setTime] = useState(""); // HH:MM
  const [loading, setLoading] = useState(true);
  const [booking, setBooking] = useState(false);

  // ------------------- Fetch doctors -------------------
  useEffect(() => {
    const fetchDoctors = async () => {
      try {
        const response = await ApiService.get("/doctor");
        // Ensure we get an array of doctors
        const doctorList = Array.isArray(response)
          ? response
          : response.data || response.doctors || [];
        setDoctors(doctorList);
      } catch (error) {
        console.error("Error fetching doctors:", error);
        Alert.alert("Error", "Failed to load doctors");
      } finally {
        setLoading(false);
      }
    };
    fetchDoctors();
  }, []);

  // ------------------- Book Appointment -------------------
  const handleBookAppointment = async () => {
    if (!selectedDoctor) return Alert.alert("Error", "Select a doctor first");
    if (!date) return Alert.alert("Error", "Enter appointment date");
    if (!time) return Alert.alert("Error", "Enter appointment time");

    setBooking(true);

    try {
      // Map _id to doctorName for backend
      const selectedDoctorName = doctors.find((d) => d._id === selectedDoctor)?.name;

      if (!selectedDoctorName) {
        return Alert.alert("Error", "Selected doctor is invalid");
      }

      const payload = {
        doctorName: selectedDoctorName,
        date,
        time,
      };

      // Send POST request with JWT attached automatically by ApiService
      const res = await ApiService.post("/appointments", payload);

      if (res?.appointment) {
        Alert.alert(
          "Appointment Booked",
          `Doctor: ${selectedDoctorName}\nDate: ${date}\nTime: ${time}`
        );
        setDate("");
        setTime("");
        setSelectedDoctor("");
      } else {
        Alert.alert("Error", res?.msg || "Booking failed");
      }
    } catch (err: any) {
      console.error("Booking Error:", err);
      Alert.alert(
        "Error",
        err.response?.data?.msg || err.message || "Failed to book appointment"
      );
    } finally {
      setBooking(false);
    }
  };

  // ------------------- UI -------------------
  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#007bff" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.label}>Select Doctor</Text>
      <Picker
        selectedValue={selectedDoctor}
        onValueChange={(value) => setSelectedDoctor(value)}
        style={styles.picker}
      >
        <Picker.Item label="-- Choose Doctor --" value="" />
        {doctors.map((doc) => (
          <Picker.Item key={doc._id} label={doc.name} value={doc._id} />
        ))}
      </Picker>

      <Text style={styles.label}>Appointment Date (YYYY-MM-DD)</Text>
      <TextInput
        style={styles.input}
        placeholder="2025-10-25"
        value={date}
        onChangeText={setDate}
      />

      <Text style={styles.label}>Appointment Time (HH:MM)</Text>
      <TextInput
        style={styles.input}
        placeholder="14:30"
        value={time}
        onChangeText={setTime}
      />

      <TouchableOpacity
        style={[styles.button, booking && { opacity: 0.7 }]}
        onPress={handleBookAppointment}
        disabled={booking}
      >
        {booking ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <Text style={styles.buttonText}>Book Appointment</Text>
        )}
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20 },
  label: { fontSize: 18, fontWeight: "bold", marginTop: 15, marginBottom: 5 },
  picker: { height: 50, backgroundColor: "#f0f0f0", borderRadius: 5 },
  input: {
    height: 50,
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 5,
    paddingHorizontal: 10,
    marginBottom: 15,
    backgroundColor: "#fff",
  },
  button: {
    marginTop: 20,
    backgroundColor: "#007bff",
    padding: 15,
    borderRadius: 5,
    alignItems: "center",
  },
  buttonText: { color: "#fff", fontSize: 16, fontWeight: "bold" },
  center: { flex: 1, justifyContent: "center", alignItems: "center" },
});

export default AppointmentScreen;
