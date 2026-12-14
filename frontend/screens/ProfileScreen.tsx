import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  TouchableOpacity,
  Image,
  ScrollView,
  Alert,
  Switch,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import * as ImagePicker from "expo-image-picker";
import { Ionicons } from "@expo/vector-icons";
import { Picker } from "@react-native-picker/picker";
import axios from "axios";
import { useNavigation, useRoute } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";

type RootStackParamList = {
  Login: undefined;
  Dashboard: undefined;
  Profile: { userId?: string; role?: string };
  Appointments: undefined;
  MedicalRecords: undefined;
  Prescriptions: undefined;
};

type ProfileScreenNavigationProp = NativeStackNavigationProp<
  RootStackParamList,
  "Profile"
>;

export default function ProfileScreen() {
  const navigation = useNavigation<ProfileScreenNavigationProp>();
  const route = useRoute<any>();
  const { role, userId } = route.params || {};

  const [loading, setLoading] = useState(true);

  const [profileImage, setProfileImage] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");

  const [gender, setGender] = useState("");
  const [age, setAge] = useState("");
  const [height, setHeight] = useState("");
  const [weight, setWeight] = useState("");

  const [specialization, setSpecialization] = useState("");
  const [licenseId, setLicenseId] = useState("");

  const [notificationsEnabled, setNotificationsEnabled] = useState(false);
  const [darkTheme, setDarkTheme] = useState(false);

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  // Fetch user profile from backend
  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const response = await axios.get(
          `http://192.168.43.252:5000/api/profile/${userId}`
        );
        const data = response.data;

        // Fill values if available, otherwise leave blank
        setName(data.name || "");
        setEmail(data.email || "");
        setGender(data.gender || "");
        setAge(data.age?.toString() || "");
        setHeight(data.height?.toString() || "");
        setWeight(data.weight?.toString() || "");
        setSpecialization(data.specialization || "");
        setLicenseId(data.licenseId || "");
        setProfileImage(data.profileImage || null);
      } catch (error) {
        console.error("Profile fetch error:", error);
        Alert.alert("Error", "Failed to load profile data");
      } finally {
        setLoading(false);
      }
    };

    if (userId) {
      fetchProfile();
    } else {
      setLoading(false);
    }
  }, [userId]);

  const handleSaveProfile = async () => {
    try {
      const updatedData = {
        name,
        email,
        gender,
        age,
        height,
        weight,
        specialization,
        licenseId,
      };

      await axios.put(`http://192.168.43.252:5000/api/profile/${userId}`, updatedData);
      Alert.alert("Success", "Profile updated successfully!");
    } catch (error) {
      console.error("Update error:", error);
      Alert.alert("Error", "Failed to update profile");
    }
  };

  const handleLogout = () => {
    navigation.navigate("Login");
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={{ fontSize: 18 }}>Loading profile...</Text>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView contentContainerStyle={styles.container}>
        <Text style={{ fontSize: 16, marginBottom: 10 }}>
          Role: {role ?? "No role passed"}
        </Text>

        {/* Profile Image */}
        <View style={styles.profileImageWrapper}>
          {profileImage ? (
            <Image source={{ uri: profileImage }} style={styles.profileImage} />
          ) : (
            <View style={[styles.profileImage, styles.placeholder]}>
              <Text style={{ color: "#fff" }}>Upload</Text>
            </View>
          )}
        </View>

        {/* Input Fields */}
        <TextInput
          placeholder="Name"
          style={styles.input}
          value={name}
          onChangeText={setName}
        />
        <TextInput
          placeholder="Email"
          style={styles.input}
          value={email}
          onChangeText={setEmail}
        />

        {role === "patient" && (
          <>
            <Picker
              selectedValue={gender}
              onValueChange={setGender}
              style={styles.input}
            >
              <Picker.Item label="Select Gender" value="" />
              <Picker.Item label="Male" value="male" />
              <Picker.Item label="Female" value="female" />
            </Picker>

            <TextInput
              placeholder="Age"
              style={styles.input}
              value={age}
              onChangeText={setAge}
              keyboardType="numeric"
            />
            <TextInput
              placeholder="Height (cm)"
              style={styles.input}
              value={height}
              onChangeText={setHeight}
              keyboardType="numeric"
            />
            <TextInput
              placeholder="Weight (kg)"
              style={styles.input}
              value={weight}
              onChangeText={setWeight}
              keyboardType="numeric"
            />
          </>
        )}

        {role === "doctor" && (
          <>
            <TextInput
              placeholder="Specialization"
              style={styles.input}
              value={specialization}
              onChangeText={setSpecialization}
            />
            <TextInput
              placeholder="License ID"
              style={styles.input}
              value={licenseId}
              onChangeText={setLicenseId}
            />
          </>
        )}

        <TouchableOpacity style={styles.saveButton} onPress={handleSaveProfile}>
          <Text style={styles.saveButtonText}>Save Profile</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
          <Text style={styles.logoutButtonText}>Logout</Text>
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 20,
    backgroundColor: "#f8f9fa",
    alignItems: "center",
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  profileImageWrapper: { marginBottom: 20 },
  profileImage: { width: 120, height: 120, borderRadius: 60 },
  placeholder: { backgroundColor: "#4CAF50", justifyContent: "center", alignItems: "center" },
  input: {
    width: "100%",
    padding: 15,
    borderRadius: 12,
    backgroundColor: "#fff",
    marginVertical: 8,
  },
  saveButton: {
    backgroundColor: "#4CAF50",
    paddingVertical: 15,
    paddingHorizontal: 50,
    borderRadius: 12,
    marginTop: 20,
  },
  saveButtonText: { color: "#fff", fontSize: 18, fontWeight: "bold" },
  logoutButton: {
    backgroundColor: "#e63946",
    paddingVertical: 15,
    paddingHorizontal: 50,
    borderRadius: 12,
    marginTop: 30,
  },
  logoutButtonText: { color: "#fff", fontSize: 18, fontWeight: "bold" },
});
