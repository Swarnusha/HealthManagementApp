// screens/DashboardScreen.tsx
import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  FlatList,
  ScrollView,
  Linking,
  Alert,
  ActivityIndicator,
  Image,
  Platform,
} from "react-native";
import { useRole } from "../context/RoleContext";
import { useAppointments } from "../context/AppointmentContext";
import apiService from "../services/apiService";
import axios from "axios";
import * as ImagePicker from "expo-image-picker";
import { useIsFocused } from "@react-navigation/native";

export default function DashboardScreen({ navigation }: any) {
  const { role } = useRole();
  const { appointments } = useAppointments();
  const isFocused = useIsFocused();

  const [records, setRecords] = useState<any[]>([]);
  const [patients, setPatients] = useState<any[]>([]);
  const [loadingRecords, setLoadingRecords] = useState(false);
  const [loadingPatients, setLoadingPatients] = useState(false);
  const [prescriptionFile, setPrescriptionFile] = useState<string | null>(null);
  const [uploadingPrescription, setUploadingPrescription] = useState(false);
  const [userName, setUserName] = useState("");

  const BACKEND_URL = "http://192.168.43.252:5000";

  // Fetch user info
  useEffect(() => {
    const fetchUserData = async () => {
      const storedData = await apiService.getStoredUser();
      if (storedData?.user) setUserName(storedData.user.name);
    };
    fetchUserData();
  }, []);

  // Fetch medical records (Patient)
  const fetchRecords = async () => {
    if (role !== "patient") return;
    setLoadingRecords(true);
    try {
      const token = await apiService.getStoredToken();
      const res = await axios.get(`${BACKEND_URL}/api/medicalrecords`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setRecords(res.data.records || res.data || []);
    } catch (err) {
      console.error(err);
      Alert.alert("Error", "Failed to fetch medical records.");
    } finally {
      setLoadingRecords(false);
    }
  };

  // Fetch patients (Doctor)
  const fetchPatients = async () => {
    if (role !== "doctor") return;
    setLoadingPatients(true);
    try {
      const token = await apiService.getStoredToken();
      const res = await apiService.api.get("/patients", {
        headers: { Authorization: `Bearer ${token}` },
      });
      setPatients(res.data.patients || []);
    } catch (err: any) {
      console.error(err);
      Alert.alert("Error", "Failed to fetch patients.");
    } finally {
      setLoadingPatients(false);
    }
  };

  useEffect(() => {
    if (isFocused) {
      fetchRecords();
      fetchPatients();
    }
  }, [isFocused, role]);

  // Filter appointments
  const filteredAppointments =
    role === "patient"
      ? appointments.filter((appt) => appt.patient === userName || appt.patient === "You")
      : appointments.filter((appt) => appt.doctor === userName || appt.doctor === "Dr. Smith");

  // Upload Prescription
  const pickImage = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== "granted") return Alert.alert("Permission denied");
    const result = await ImagePicker.launchImageLibraryAsync({ allowsEditing: true, quality: 1 });
    if (!result.canceled) {
      setPrescriptionFile(result.assets[0].uri);
      uploadPrescription(result.assets[0].uri);
    }
  };

  const takePhoto = async () => {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== "granted") return Alert.alert("Permission denied");
    const result = await ImagePicker.launchCameraAsync({ allowsEditing: true, quality: 1 });
    if (!result.canceled) {
      setPrescriptionFile(result.assets[0].uri);
      uploadPrescription(result.assets[0].uri);
    }
  };

  const uploadPrescription = async (uri: string) => {
    setUploadingPrescription(true);
    try {
      const token = await apiService.getStoredToken();
      const formData = new FormData();
      formData.append("file", {
        uri: Platform.OS === "ios" ? uri.replace("file://", "") : uri,
        name: `prescription-${Date.now()}.jpg`,
        type: "image/jpeg",
      } as any);

      const res = await fetch(`${apiService.API_BASE_URL}/api/prescriptions/upload`, {
        method: "POST",
        body: formData,
        headers: { Authorization: `Bearer ${token}` },
      });

      if (!res.ok) throw new Error("Upload failed");
      Alert.alert("Success", "Prescription uploaded successfully!");
    } catch (err) {
      console.error(err);
      Alert.alert("Error", "Failed to upload prescription.");
    } finally {
      setUploadingPrescription(false);
    }
  };

  const dashboardButtons = role === "patient"
    ? [
        { title: "Book Appointment", action: () => navigation.navigate("Appointments") },
        { title: "Upload Medical Records", action: () => navigation.navigate("MedicalRecords") },
        { title: "View Prescriptions", action: () => navigation.navigate("Prescriptions") },
        { title: "Profile", action: () => navigation.navigate("Profile", { role }) },
        { title: "AI Symptom Checker", action: () => navigation.navigate("SymptomChecker", { patientName: userName }) },
      ]
    : [
        { title: "Profile", action: () => navigation.navigate("Profile", { role }) },
        { title: "View Appointments", action: () => navigation.navigate("Appointments") },
        { title: "View Medical Records", action: () => navigation.navigate("MedicalRecords") },
        { title: uploadingPrescription ? "Uploading..." : "Upload Prescription", action: handleUploadPrescription },
      ];

  const handleUploadPrescription = () => {
    if (Platform.OS === "ios") pickImage(); // Simplified for demo
    else Alert.alert("Choose an option", "Use camera or gallery");
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>{role === "patient" ? "Patient Dashboard" : "Doctor Dashboard"}</Text>

      {dashboardButtons.map((btn, idx) => (
        <TouchableOpacity key={idx} style={styles.button} onPress={btn.action}>
          <Text style={styles.buttonText}>{btn.title}</Text>
        </TouchableOpacity>
      ))}

      {role === "doctor" && prescriptionFile && (
        <Image source={{ uri: prescriptionFile }} style={{ width: 120, height: 120, marginVertical: 10, borderRadius: 8 }} />
      )}

      {/* Appointments */}
      <Text style={styles.sectionTitle}>Appointments:</Text>
      {filteredAppointments.length === 0 ? (
        <Text style={styles.emptyText}>No appointments yet.</Text>
      ) : (
        filteredAppointments.map((appt, idx) => (
          <View key={idx} style={styles.card}>
            <Text style={{ fontWeight: "600" }}>
              {role === "patient" ? `Doctor: ${appt.doctor}` : `Patient: ${appt.patient}`}
            </Text>
            <Text>Date: {appt.date}</Text>
          </View>
        ))
      )}

      {/* Records / Patients */}
      {role === "patient" && (
        <>
          <Text style={styles.sectionTitle}>Medical Records:</Text>
          {loadingRecords ? <ActivityIndicator size="large" color="#4CAF50" /> : records.length === 0 ? (
            <Text style={styles.emptyText}>No records found.</Text>
          ) : (
            records.map((rec, idx) => (
              <TouchableOpacity
                key={idx}
                style={styles.recordCard}
                onPress={() => Linking.openURL(`${BACKEND_URL}${rec.filePath}`).catch(() => Alert.alert("Error", "Unable to open file"))}
              >
                <Text>📄 {rec.fileName}</Text>
              </TouchableOpacity>
            ))
          )}
        </>
      )}

      {role === "doctor" && (
        <>
          <Text style={styles.sectionTitle}>Patients:</Text>
          {loadingPatients ? <ActivityIndicator size="large" color="#4CAF50" /> : patients.length === 0 ? (
            <Text style={styles.emptyText}>No patients found.</Text>
          ) : (
            patients.map((p, idx) => <Text key={idx}>{p.name} ({p.email})</Text>)
          )}
        </>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flexGrow: 1, padding: 20, alignItems: "center", backgroundColor: "#f8f9fa" },
  title: { fontSize: 24, fontWeight: "bold", marginBottom: 20, textAlign: "center" },
  button: { backgroundColor: "#4CAF50", padding: 15, marginVertical: 10, borderRadius: 10, width: "80%", alignItems: "center" },
  buttonText: { color: "#fff", textAlign: "center", fontWeight: "bold" },
  sectionTitle: { fontWeight: "bold", fontSize: 18, marginTop: 20 },
  card: { width: "100%", backgroundColor: "#e0f7fa", padding: 12, borderRadius: 8, marginVertical: 4 },
  emptyText: { fontStyle: "italic", marginVertical: 5 },
  recordCard: { width: "100%", backgroundColor: "#f4f4f4", padding: 12, borderRadius: 8, marginVertical: 4 },
});
