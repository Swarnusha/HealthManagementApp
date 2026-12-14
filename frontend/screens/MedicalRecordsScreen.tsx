// screens/MedicalRecordsScreen.tsx
import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  FlatList,
  Alert,
  StyleSheet,
  ActivityIndicator,
} from "react-native";
import * as ImagePicker from "expo-image-picker";
import { useRole } from "../context/RoleContext";
import apiService from "../services/apiService";

export default function MedicalRecordsScreen() {
  const { role, user } = useRole(); // user expected to have .name
  const [patients, setPatients] = useState<any[]>([]);
  const [selectedPatient, setSelectedPatient] = useState<string>("");
  const [records, setRecords] = useState<any[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [uploading, setUploading] = useState<boolean>(false);

  // ---------- Helper: show error and log ----------
  const showError = (title: string, err: any) => {
    console.error(title, err);
    const msg = err?.response?.data?.message || err?.message || "Something went wrong";
    Alert.alert(title, msg);
  };

  // ---------- Fetch initial data ----------
  useEffect(() => {
    const fetchInitial = async () => {
      setLoading(true);
      try {
        if (role === "patient") {
          const data = await apiService.get("/medical-records/mine");
          const recordsArray = Array.isArray(data.records)
            ? data.records
            : Array.isArray(data)
            ? data
            : data.records || [];
          setRecords(recordsArray);
        } else if (role === "doctor") {
          const data = await apiService.get("/patient");
          const patientsArray = Array.isArray(data)
            ? data
            : Array.isArray(data.data)
            ? data.data
            : Array.isArray(data.patients)
            ? data.patients
            : data.data || data.patients || [];
          setPatients(patientsArray);
        }
      } catch (err) {
        showError("Failed to fetch data", err);
      } finally {
        setLoading(false);
      }
    };

    fetchInitial();
  }, [role]);

  // ---------- Doctor: fetch selected patient's records ----------
  const fetchRecordsForPatient = async (patientId: string) => {
    try {
      setLoading(true);
      setSelectedPatient(patientId);
      const data = await apiService.get(`/patient/medicalrecords/${patientId}`);
      const recordsArray = Array.isArray(data.records)
        ? data.records
        : Array.isArray(data)
        ? data
        : data.data?.records || data.records || data.data || [];
      setRecords(recordsArray);
    } catch (err) {
      showError("Failed to fetch patient records", err);
    } finally {
      setLoading(false);
    }
  };

  // ---------- Upload helper: request permissions ----------
  const requestPermissions = async (forCamera: boolean) => {
    try {
      if (forCamera) {
        const cam = await ImagePicker.requestCameraPermissionsAsync();
        if (cam.status !== "granted") {
          Alert.alert("Permission needed", "Camera permission is required to take photos.");
          return false;
        }
      } else {
        const lib = await ImagePicker.requestMediaLibraryPermissionsAsync();
        if (lib.status !== "granted") {
          Alert.alert("Permission needed", "Media library permission is required to pick files.");
          return false;
        }
      }
      return true;
    } catch (err) {
      showError("Permission error", err);
      return false;
    }
  };

  // ---------- Upload file (gallery or camera) ----------
  const handleUpload = async (source: "camera" | "gallery") => {
    try {
      const ok = await requestPermissions(source === "camera");
      if (!ok) return;

      let result;
      if (source === "camera") {
        result = await ImagePicker.launchCameraAsync({
          mediaTypes: ImagePicker.MediaTypeOptions.Images,
          quality: 0.8,
        });
      } else {
        result = await ImagePicker.launchImageLibraryAsync({
          mediaTypes: ImagePicker.MediaTypeOptions.Images,
          quality: 0.8,
        });
      }

      if (result.canceled || !result.assets || result.assets.length === 0) return;

      const uri = result.assets[0].uri;
      if (!uri) {
        Alert.alert("Upload error", "Selected file has no URI.");
        return;
      }

      setUploading(true);

      const name = uri.split("/").pop() || `upload-${Date.now()}`;
      const formData = new FormData();
      formData.append("file", {
        uri,
        name,
        type: name.includes(".") ? `image/${name.split(".").pop()}` : "application/octet-stream",
      } as any);

      if (user?.name) formData.append("patientName", user.name);

      const payload = await apiService.post("/medical-records/upload", formData, true);

      if (payload && (payload.success || payload.record)) {
        Alert.alert("Success", "Record uploaded successfully!");
        if (role === "patient") {
          const updated = await apiService.get("/medical-records/mine");
          const recordsArray = Array.isArray(updated.records)
            ? updated.records
            : Array.isArray(updated)
            ? updated
            : updated.data || [];
          setRecords(recordsArray);
        }
      } else {
        showError("Upload failed", payload || "Unknown response from server");
      }
    } catch (err) {
      showError("Failed to upload record", err);
    } finally {
      setUploading(false);
    }
  };

  // ---------- Render ----------
  return (
    <View style={styles.container}>
      <Text style={styles.title}>
        {role === "patient" ? "Upload Medical Records" : "View Medical Records"}
      </Text>

      {loading && <ActivityIndicator size="small" color="#4CAF50" style={{ marginVertical: 8 }} />}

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
                onPress={() => fetchRecordsForPatient(p._id)}
              >
                <Text style={selectedPatient === p._id ? { color: "#fff" } : undefined}>
                  {p.name}
                </Text>
              </TouchableOpacity>
            ))
          )}
        </>
      )}

      {role === "patient" && (
        <View style={{ flexDirection: "row", marginVertical: 10 }}>
          <TouchableOpacity
            style={[styles.button, { marginRight: 10 }]}
            onPress={() => handleUpload("gallery")}
            disabled={uploading}
          >
            {uploading ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>Gallery</Text>}
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.button}
            onPress={() => handleUpload("camera")}
            disabled={uploading}
          >
            {uploading ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>Camera</Text>}
          </TouchableOpacity>
        </View>
      )}

      <FlatList
        data={records}
        keyExtractor={(item) => item._id || item.filePath || Math.random().toString()}
        renderItem={({ item }) => (
          <View style={styles.recordCard}>
            <Text style={{ fontWeight: "600" }}>{item.fileName || item.name || "Record"}</Text>
            <Text style={{ color: "#555", marginTop: 4 }}>{item.notes || item.mimeType || (item.filePath ?? "")}</Text>
          </View>
        )}
        ListEmptyComponent={<Text style={{ marginTop: 16, fontStyle: "italic" }}>No records found.</Text>}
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
  selectedPatient: {
    backgroundColor: "#4CAF50",
  },
  button: {
    backgroundColor: "#007bff",
    padding: 12,
    borderRadius: 8,
    alignItems: "center",
    flex: 1,
  },
  buttonText: { color: "#fff", fontWeight: "bold" },
  recordCard: {
    padding: 12,
    backgroundColor: "#f1f1f1",
    borderRadius: 8,
    marginBottom: 8,
  },
});
