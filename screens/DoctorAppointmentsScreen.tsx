// screens/DoctorAppointmentsScreen.tsx
import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  ActivityIndicator,
  Alert,
} from "react-native";
import ApiService from "../services/apiService";

const DoctorAppointmentsScreen = () => {
  const [appointments, setAppointments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAppointments = async () => {
      try {
        // Get logged-in doctor name
        const user = await ApiService.getStoredUser();
        if (!user) return Alert.alert("Error", "User not found");

        const doctorName = user.name;
        const res = await ApiService.getDoctorAppointments(doctorName);

        if (res.success) {
          setAppointments(res.appointments);
        } else {
          Alert.alert("Error", res.msg || "Failed to fetch appointments");
        }
      } catch (err: any) {
        console.error("Doctor Appointments Error:", err);
        Alert.alert(
          "Error",
          err.message || "Failed to fetch appointments"
        );
      } finally {
        setLoading(false);
      }
    };

    fetchAppointments();
  }, []);

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#007bff" />
      </View>
    );
  }

  if (appointments.length === 0) {
    return (
      <View style={styles.center}>
        <Text>No appointments found</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={appointments}
        keyExtractor={(item) => item._id}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <Text style={styles.patientName}>Patient: {item.patientName}</Text>
            <Text>Date: {item.date}</Text>
            <Text>Time: {item.time}</Text>
          </View>
        )}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20 },
  center: { flex: 1, justifyContent: "center", alignItems: "center" },
  card: {
    backgroundColor: "#f0f0f0",
    padding: 15,
    borderRadius: 8,
    marginBottom: 10,
  },
  patientName: { fontWeight: "bold", fontSize: 16 },
});

export default DoctorAppointmentsScreen;
