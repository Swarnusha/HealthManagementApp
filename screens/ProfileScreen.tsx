// screens/ProfileScreen.tsx
import React, { useState } from "react";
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
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { useNavigation, useRoute } from "@react-navigation/native";

// Define navigation types
type RootStackParamList = {
  Login: undefined;
  Dashboard: undefined;
  Profile: { role?: string };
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
  const { role } = route.params || {}; // safe access

  const [profileImage, setProfileImage] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [gender, setGender] = useState("");
  const [age, setAge] = useState("");
  const [height, setHeight] = useState("");
  const [weight, setWeight] = useState("");
  const [notificationsEnabled, setNotificationsEnabled] = useState(false);
  const [darkTheme, setDarkTheme] = useState(false);

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  // Pick image from gallery
  const pickImage = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== "granted") {
      Alert.alert(
        "Permission denied",
        "Allow access to your gallery to upload profile picture."
      );
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 1,
    });

    if (!result.canceled) {
      setProfileImage(result.assets[0].uri);
    }
  };

  // Take photo using camera
  const takePhoto = async () => {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== "granted") {
      Alert.alert("Permission denied", "Allow access to your camera.");
      return;
    }

    const result = await ImagePicker.launchCameraAsync({
      allowsEditing: true,
      aspect: [1, 1],
      quality: 1,
    });

    if (!result.canceled) {
      setProfileImage(result.assets[0].uri);
    }
  };

  const handleSaveProfile = () => {
    if (!name || !email) {
      Alert.alert("Error", "Name and Email are required.");
      return;
    }
    if (isNaN(Number(age)) || isNaN(Number(height)) || isNaN(Number(weight))) {
      Alert.alert("Error", "Age, height, and weight must be numbers.");
      return;
    }
    Alert.alert("Success", "Profile updated successfully!");
  };

  const handleChangePassword = () => {
    if (!currentPassword || !newPassword || !confirmPassword) {
      Alert.alert("Error", "Please fill all password fields.");
      return;
    }
    if (newPassword !== confirmPassword) {
      Alert.alert("Error", "New passwords do not match.");
      return;
    }
    Alert.alert("Success", "Password changed successfully!");
    setCurrentPassword("");
    setNewPassword("");
    setConfirmPassword("");
  };

  const handleLogout = () => {
    navigation.navigate("Login");
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView
        contentContainerStyle={[
          styles.container,
          darkTheme && styles.darkContainer,
        ]}
      >
        {/* Display Role */}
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
          <View style={styles.cameraButtons}>
            <TouchableOpacity style={styles.cameraIcon} onPress={pickImage}>
              <Ionicons name="image" size={24} color="#fff" />
            </TouchableOpacity>
            <TouchableOpacity style={styles.cameraIcon} onPress={takePhoto}>
              <Ionicons name="camera" size={24} color="#fff" />
            </TouchableOpacity>
          </View>
        </View>

        {/* Editable Fields */}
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
          keyboardType="email-address"
        />

        {/* Gender Picker */}
        <View style={[styles.input, { padding: 0 }]}>
          <Picker
            selectedValue={gender}
            onValueChange={(itemValue) => setGender(itemValue)}
            style={{ color: darkTheme ? "#fff" : "#000" }}
          >
            <Picker.Item label="Select Gender" value="" />
            <Picker.Item label="Male" value="male" />
            <Picker.Item label="Female" value="female" />
            <Picker.Item label="Other" value="other" />
          </Picker>
        </View>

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

        {/* Save Profile */}
        <TouchableOpacity style={styles.saveButton} onPress={handleSaveProfile}>
          <Text style={styles.saveButtonText}>Save Profile</Text>
        </TouchableOpacity>

        {/* Change Password */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Change Password</Text>
          <TextInput
            placeholder="Current Password"
            style={styles.input}
            secureTextEntry
            value={currentPassword}
            onChangeText={setCurrentPassword}
          />
          <TextInput
            placeholder="New Password"
            style={styles.input}
            secureTextEntry
            value={newPassword}
            onChangeText={setNewPassword}
          />
          <TextInput
            placeholder="Confirm New Password"
            style={styles.input}
            secureTextEntry
            value={confirmPassword}
            onChangeText={setConfirmPassword}
          />
          <TouchableOpacity style={styles.saveButton} onPress={handleChangePassword}>
            <Text style={styles.saveButtonText}>Change Password</Text>
          </TouchableOpacity>
        </View>

        {/* Settings */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Settings</Text>
          <View style={styles.settingRow}>
            <Text style={styles.settingText}>Enable Notifications</Text>
            <Switch
              value={notificationsEnabled}
              onValueChange={setNotificationsEnabled}
            />
          </View>
          <View style={styles.settingRow}>
            <Text style={styles.settingText}>Dark Theme</Text>
            <Switch value={darkTheme} onValueChange={setDarkTheme} />
          </View>
          <View style={styles.settingRow}>
            <Text style={styles.settingText}>App Version</Text>
            <Text style={styles.settingText}>1.0.0</Text>
          </View>
        </View>

        {/* Logout */}
        <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
          <Text style={styles.logoutButtonText}>Logout</Text>
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 20, backgroundColor: "#f8f9fa", alignItems: "center", flexGrow: 1 },
  darkContainer: { backgroundColor: "#1e1e1e" },
  profileImageWrapper: { position: "relative", marginBottom: 20, alignItems: "center" },
  profileImage: { width: 120, height: 120, borderRadius: 60 },
  placeholder: { backgroundColor: "#4CAF50", justifyContent: "center", alignItems: "center" },
  cameraButtons: { flexDirection: "row", marginTop: 8 },
  cameraIcon: { backgroundColor: "#4CAF50", borderRadius: 20, padding: 8, marginHorizontal: 5 },
  input: {
    width: "100%",
    padding: 15,
    borderRadius: 12,
    backgroundColor: "#fff",
    marginVertical: 8,
    fontSize: 16,
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
  },
  saveButton: {
    backgroundColor: "#4CAF50",
    paddingVertical: 15,
    paddingHorizontal: 50,
    borderRadius: 12,
    marginTop: 20,
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
  },
  saveButtonText: { color: "#fff", fontSize: 18, fontWeight: "bold", textAlign: "center" },
  section: { width: "100%", marginTop: 30 },
  sectionTitle: { fontSize: 18, fontWeight: "bold", marginBottom: 10, color: "#333" },
  settingRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: "#ddd" },
  settingText: { fontSize: 16, color: "#333" },
  logoutButton: { backgroundColor: "#e63946", paddingVertical: 15, paddingHorizontal: 50, borderRadius: 12, marginTop: 30, shadowColor: "#000", shadowOpacity: 0.1, shadowRadius: 4, shadowOffset: { width: 0, height: 2 } },
  logoutButtonText: { color: "#fff", fontSize: 18, fontWeight: "bold", textAlign: "center" },
});
