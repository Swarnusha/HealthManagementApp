// screens/DashboardScreen.tsx
import React, { useEffect, useState } from "react";
import { View, Text, ScrollView, Dimensions, StyleSheet, ActivityIndicator, Alert } from "react-native";
import { Card } from "react-native-paper";
import { LineChart, PieChart } from "react-native-chart-kit";
import { Ionicons } from "@expo/vector-icons";
import { useRole } from "../context/RoleContext";
import { useAppointments } from "../context/AppointmentContext";
import apiService from "../services/apiService";

export default function DashboardScreen() {
  const { role } = useRole();
  const { appointments } = useAppointments();
  const screenWidth = Dimensions.get("window").width - 32;

  const [loading, setLoading] = useState(true);
  const [weeklySteps, setWeeklySteps] = useState<number[]>([]);
  const [heartRate, setHeartRate] = useState<number>(0);
  const [sleepData, setSleepData] = useState({ deep: 0, light: 0, awake: 0 });

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const token = await apiService.getStoredToken();
        if (!token) throw new Error("User not logged in");

        const endpoint = role === "doctor" ? "/doctor/dashboard" : "/patient/dashboard";

        const res = await apiService.api.get(endpoint, {
          headers: { Authorization: `Bearer ${token}` },
        });

        setHeartRate(res.data.heartRate || 0);
        setWeeklySteps(res.data.weeklySteps || []);
        setSleepData(res.data.sleepData || { deep: 0, light: 0, awake: 0 });
      } catch (err: any) {
        console.error("Dashboard fetch failed:", err);
        Alert.alert("Error", "Failed to load dashboard data.");
      } finally {
        setLoading(false);
      }
    };

    if (role) fetchDashboardData();
  }, [role]);

  if (!role) {
    return (
      <View style={styles.centerContainer}>
        <Text style={styles.title}>Role not set. Please login again.</Text>
      </View>
    );
  }

  if (loading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color="#4CAF50" />
      </View>
    );
  }

  // For doctors: filter appointments for this doctor
  const doctorAppointments = appointments.filter(
    (appt) => appt.doctor === "Dr. Smith" // replace with actual doctor username
  );

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.title}>{role === "doctor" ? "Doctor" : "Patient"} Dashboard</Text>

      {/* Quick Stats */}
      <View style={styles.statsContainer}>
        <Card style={styles.card}>
          <Ionicons name="heart" size={28} color="#e63946" />
          <Text style={styles.statValue}>{heartRate} bpm</Text>
          <Text style={styles.statLabel}>Heart Rate</Text>
        </Card>

        <Card style={styles.card}>
          <Ionicons name="walk" size={28} color="#457b9d" />
          <Text style={styles.statValue}>
            {weeklySteps.reduce((a, b) => a + b, 0)}
          </Text>
          <Text style={styles.statLabel}>Total Steps</Text>
        </Card>
      </View>

      {/* Line Chart */}
      <Card style={styles.chartCard}>
        <Text style={styles.chartTitle}>Weekly Activity</Text>
        <LineChart
          data={{ labels: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"], datasets: [{ data: weeklySteps }] }}
          width={screenWidth}
          height={200}
          chartConfig={{
            backgroundColor: "#ffffff",
            backgroundGradientFrom: "#ffffff",
            backgroundGradientTo: "#ffffff",
            color: (opacity = 1) => `rgba(67, 97, 238, ${opacity})`,
            labelColor: () => "#555",
          }}
          bezier
          style={{ borderRadius: 12 }}
        />
      </Card>

      {/* Pie Chart */}
      <Card style={styles.chartCard}>
        <Text style={styles.chartTitle}>Sleep Breakdown</Text>
        <PieChart
          data={[
            { name: "Deep Sleep", population: sleepData.deep, color: "#2a9d8f", legendFontColor: "#333", legendFontSize: 14 },
            { name: "Light Sleep", population: sleepData.light, color: "#e9c46a", legendFontColor: "#333", legendFontSize: 14 },
            { name: "Awake", population: sleepData.awake, color: "#e76f51", legendFontColor: "#333", legendFontSize: 14 },
          ]}
          width={screenWidth}
          height={200}
          chartConfig={{ color: () => "#333" }}
          accessor="population"
          backgroundColor="transparent"
          paddingLeft="10"
          absolute
        />
      </Card>

      {/* Doctor Live Appointments */}
      {role === "doctor" && (
        <View style={{ marginTop: 20 }}>
          <Text style={styles.sectionTitle}>Live Appointments</Text>
          {doctorAppointments.length === 0 ? (
            <Text>No appointments yet.</Text>
          ) : (
            doctorAppointments.map((appt, idx) => (
              <View key={idx} style={styles.apptCard}>
                <Text>Patient: {appt.patient}</Text>
                <Text>Date: {appt.date}</Text>
              </View>
            ))
          )}
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, backgroundColor: "#f8f9fa" },
  centerContainer: { flex: 1, justifyContent: "center", alignItems: "center" },
  title: { fontSize: 28, fontWeight: "bold", marginBottom: 16, textAlign: "center" },
  statsContainer: { flexDirection: "row", justifyContent: "space-between", marginBottom: 16 },
  card: { flex: 1, margin: 4, padding: 16, alignItems: "center" },
  statValue: { fontSize: 16, fontWeight: "600", marginTop: 8 },
  statLabel: { color: "gray", marginTop: 4 },
  chartCard: { marginVertical: 12, padding: 16, borderRadius: 12 },
  chartTitle: { fontSize: 18, fontWeight: "bold", marginBottom: 8 },
  sectionTitle: { fontSize: 20, fontWeight: "bold", marginVertical: 12 },
  apptCard: { width: "100%", backgroundColor: "#f1f1f1", padding: 12, borderRadius: 10, marginVertical: 6 },
});
