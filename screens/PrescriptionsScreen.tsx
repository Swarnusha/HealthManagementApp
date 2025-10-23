// screens/PrescriptionsScreen.tsx
import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  FlatList,
  Alert,
  StyleSheet,
  ActivityIndicator,
  Linking,
} from "react-native";
import * as DocumentPicker from "expo-document-picker";
import { useRole } from "../context/RoleContext";
import apiService, { getDoctorPatients } from "../services/apiService";

interface Patient {
  _id: string;
  name: string;
}

interface Prescription {
  _id: string;
  fileName: string;
  filePath: string;
  doctorName: string;
}

export default function PrescriptionsScreen() {
  const { role, user } = useRole();
  const [patients, setPatients] = useState<Patient[]>([]);
  const [selectedPatient, setSelectedPatient] = useState<string>("");
  const [prescriptions, setPrescriptions] = useState<Prescription[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [uploading, setUploading] = useState<boolean>(false);

  const showError = (title: string, err: any) => {
    console.error(title, err);
    const msg = err?.response?.data?.msg || err?.message || "Something went wrong";
    Alert.alert(title, msg);
  };

  // ----------------- Fetch initial data -----------------
  useEffect(() => {
    const fetchInitial = async () => {
      setLoading(true);
      try {
        if (role === "patient") {
          const res = await apiService.get("/prescriptions/mine");
          setPrescriptions(res.prescriptions || []);
        } else if (role === "doctor") {
          if (!user?.name) throw new Error("Doctor name not found in storage");
          console.log("Fetching patients for doctor:", user.name);

          const res = await getDoctorPatients(user.name);
          // Handle response safely
          if (res && res.success && Array.isArray(res.patients)) {
            setPatients(res.patients);
          } else {
            setPatients([]);
          }
        }
      } catch (err) {
        showError("Failed to fetch data", err);
      } finally {
        setLoading(false);
      }
    };
    fetchInitial();
  }, [role, user?.name]);

  // ----------------- Doctor: fetch prescriptions for selected patient -----------------
  const fetchPrescriptionsForPatient = async (patientId: string) => {
    if (!patientId) return;
    setLoading(true);
    setSelectedPatient(patientId);
    try {
      const res = await apiService.get(`/patient/prescriptions/${patientId}`);
      setPrescriptions(res.prescriptions || []);
    } catch (err) {
      showError("Failed to fetch patient prescriptions", err);
      setPrescriptions([]);
    } finally {
      setLoading(false);
    }
  };

  // ----------------- Doctor: upload prescription -----------------
  const handleUpload = async () => {
    if (!selectedPatient) return Alert.alert("Error", "Select a patient first");

    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: "*/*",
        copyToCacheDirectory: true,
      });

      if (result.type === "cancel") return;

      setUploading(true);

      const formData = new FormData();
      formData.append("file", {
        uri: result.uri,
        name: result.name,
        type: result.mimeType || "application/octet-stream",
      } as any);
      formData.append("patientId", selectedPatient);
      formData.append("doctorName", user?.name || "Unknown");

      const res = await apiService.post("/prescriptions/upload", formData, true);

      if (res.success) {
        Alert.alert("Success", "Prescription uploaded successfully!");
        fetchPrescriptionsForPatient(selectedPatient);
      } else {
        Alert.alert("Upload failed", res.msg || "Unknown error");
      }
    } catch (err) {
      showError("Upload failed", err);
    } finally {
      setUploading(false);
    }
  };

  // ----------------- UI Rendering -----------------
  return (
    <View style={styles.container}>
      <Text style={styles.title}>
        {role === "patient" ? "Your Prescriptions" : "Upload Prescription"}
      </Text>

      {loading && <ActivityIndicator size="small" color="#4CAF50" style={{ marginVertical: 8 }} />}

      {/* ----------------- Doctor View ----------------- */}
      {role === "doctor" && (
        <>
          <Text style={styles.label}>Select Patient:</Text>
          {patients.length === 0 ? (
            <Text style={{ fontStyle: "italic", marginBottom: 8 }}>No patients found</Text>
          ) : (
            patients.map((p) => (
              <TouchableOpacity
                key={p._id}
                style={[styles.patientItem, selectedPatient === p._id && styles.selectedPatient]}
                onPress={() => fetchPrescriptionsForPatient(p._id)}
              >
                <Text style={selectedPatient === p._id ? { color: "#fff" } : undefined}>
                  {p.name}
                </Text>
              </TouchableOpacity>
            ))
          )}

          <TouchableOpacity
            style={styles.button}
            onPress={handleUpload}
            disabled={uploading || !selectedPatient}
          >
            {uploading ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>Upload Prescription</Text>}
          </TouchableOpacity>
        </>
      )}

      {/* ----------------- Prescriptions List ----------------- */}
      <FlatList
        data={prescriptions}
        keyExtractor={(item) => item._id || Math.random().toString()}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={styles.card}
            onPress={() => {
              if (!item.filePath) return;
              const url = apiService.API_BASE_URL + item.filePath;
              Linking.openURL(url).catch(() => Alert.alert("Error", "Cannot open file"));
            }}
          >
            <Text style={{ fontWeight: "600" }}>Dr. {item.doctorName || "Unknown"}</Text>
            <Text style={{ color: "#555", marginTop: 4 }}>{item.fileName}</Text>
          </TouchableOpacity>
        )}
        ListEmptyComponent={
          <Text style={{ marginTop: 16, fontStyle: "italic" }}>No prescriptions found.</Text>
        }
        style={{ marginTop: 8 }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20 },
  title: { fontSize: 22, fontWeight: "bold", marginBottom: 8 },
  label: { fontSize: 16, fontWeight: "600", marginBottom: 6 },
  patientItem: {
    padding: 10,
    backgroundColor: "#eee",
    marginBottom: 6,
    borderRadius: 6,
  },
  selectedPatient: { backgroundColor: "#4CAF50" },
  button: {
    backgroundColor: "#007bff",
    padding: 12,
    borderRadius: 8,
    alignItems: "center",
    marginTop: 10,
  },
  buttonText: { color: "#fff", fontWeight: "bold" },
  card: {
    padding: 12,
    backgroundColor: "#f1f1f1",
    borderRadius: 8,
    marginBottom: 8,
  },
});
