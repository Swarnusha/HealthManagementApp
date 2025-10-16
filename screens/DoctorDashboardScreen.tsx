// screens/DoctorDashboardScreen.tsx
import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Image,
  Alert,
  FlatList,
  Platform,
  ActionSheetIOS,
  ScrollView,
} from "react-native";
import { useRole } from "../context/RoleContext";
import { useAppointments } from "../context/AppointmentContext";
import * as ImagePicker from "expo-image-picker";
import apiService from "../services/apiService";

export default function DoctorDashboardScreen({ navigation }) {
  const { role } = useRole();
  const { appointments } = useAppointments();
  const [patients, setPatients] = useState<any[]>([]);
  const [prescriptionFile, setPrescriptionFile] = useState<string | null>(null);

  // Fetch patients from backend
  useEffect(() => {
    const fetchPatients = async () => {
      if (role !== "doctor") return;
      try {
        const token = await apiService.getStoredToken();
        const res = await apiService.api.get("/patients", {
          headers: { Authorization: `Bearer ${token}` },
        });
        setPatients(res.data.patients || []);
      } catch (err: any) {
        Alert.alert("Error", err.msg || "Failed to fetch patients.");
      }
    };
    fetchPatients();
  }, [role]);

  // Filter appointments for this doctor
  const doctorAppointments = appointments.filter(
    (appt) => appt.doctor === "Dr. Smith" // Replace with actual logged-in doctor name/ID
  );

  const pickFromGallery = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== "granted")
      return Alert.alert("Permission denied", "Allow access to your gallery.");
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 1,
    });
    if (!result.canceled) {
      setPrescriptionFile(result.assets[0].uri);
      Alert.alert("Success", "Prescription uploaded from gallery!");
    }
  };

  const takePhoto = async () => {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== "granted")
      return Alert.alert("Permission denied", "Allow access to your camera.");
    const result = await ImagePicker.launchCameraAsync({
      allowsEditing: true,
      aspect: [1, 1],
      quality: 1,
    });
    if (!result.canceled) {
      setPrescriptionFile(result.assets[0].uri);
      Alert.alert("Success", "Prescription captured!");
    }
  };

  const handleUploadPrescription = () => {
    if (Platform.OS === "ios") {
      ActionSheetIOS.showActionSheetWithOptions(
        { options: ["Cancel", "Gallery", "Camera"], cancelButtonIndex: 0 },
        (buttonIndex) => {
          if (buttonIndex === 1) pickFromGallery();
          else if (buttonIndex === 2) takePhoto();
        }
      );
    } else {
      Alert.alert("Upload Prescription", "Choose an option", [
        { text: "Gallery", onPress: pickFromGallery },
        { text: "Camera", onPress: takePhoto },
        { text: "Cancel", style: "cancel" },
      ]);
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
      <Text style={styles.title}>Doctor Dashboard</Text>

      <TouchableOpacity
        onPress={() => navigation.navigate("Appointments")}
        style={styles.button}
      >
        <Text style={styles.buttonText}>View Appointments</Text>
      </TouchableOpacity>

      <TouchableOpacity onPress={handleUploadPrescription} style={styles.button}>
        <Text style={styles.buttonText}>Upload Prescription</Text>
      </TouchableOpacity>

      {prescriptionFile && (
        <Image
          source={{ uri: prescriptionFile }}
          style={{ width: 120, height: 120, marginVertical: 10, borderRadius: 8 }}
        />
      )}

      {/* Live Appointments */}
      <Text style={{ marginTop: 20, fontWeight: "bold" }}>Live Appointments:</Text>
      {doctorAppointments.length === 0 ? (
        <Text style={{ fontStyle: "italic", marginVertical: 5 }}>No appointments yet.</Text>
      ) : (
        <FlatList
          data={doctorAppointments}
          keyExtractor={(item, index) => `${item.patient}-${index}`}
          renderItem={({ item }) => (
            <View style={styles.apptCard}>
              <Text style={{ fontWeight: "600" }}>Patient: {item.patient}</Text>
              <Text>Date: {item.date}</Text>
            </View>
          )}
        />
      )}

      {/* Patients List */}
      <Text style={{ marginTop: 20, fontWeight: "bold" }}>Your Patients:</Text>
      <FlatList
        data={patients}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <Text style={{ padding: 8, fontSize: 16 }}>
            {item.name} ({item.email})
          </Text>
        )}
        ListEmptyComponent={
          <Text style={{ marginTop: 10, fontStyle: "italic" }}>No patients found.</Text>
        }
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    justifyContent: "flex-start",
    alignItems: "center",
    padding: 20,
    backgroundColor: "#f8f9fa",
  },
  title: { fontSize: 24, fontWeight: "bold", marginBottom: 20, textAlign: "center" },
  button: { backgroundColor: "#4CAF50", padding: 15, marginVertical: 10, borderRadius: 10, width: "80%" },
  buttonText: { color: "#fff", textAlign: "center", fontWeight: "bold" },
  apptCard: {
    width: "100%",
    backgroundColor: "#e0f7fa",
    padding: 12,
    borderRadius: 8,
    marginVertical: 4,
  },
});
