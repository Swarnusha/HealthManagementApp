// App.tsx
import React from "react";
import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";

// Screens
import LoginScreen from "./screens/LoginScreen";
import SignupScreen from "./screens/SignUpScreen";
import DoctorDashboardScreen from "./screens/DoctorDashboardScreen";
import PatientDashboardScreen from "./screens/PatientDashboardScreen";
import ProfileScreen from "./screens/ProfileScreen";
import AppointmentsScreen from "./screens/AppointmentsScreen";
import PrescriptionsScreen from "./screens/PrescriptionsScreen";
import MedicalRecordsScreen from "./screens/MedicalRecordsScreen";
import SymptomCheckerScreen from "./screens/SymptomCheckerScreen";
import VoiceScreen from "./screens/VoiceScreen"; // ✅ Added

// Context
import { RoleProvider } from "./context/RoleContext";

const Stack = createNativeStackNavigator();

export default function App() {
  return (
    <RoleProvider>
      <NavigationContainer>
        <Stack.Navigator initialRouteName="Login">
          {/* Login */}
          <Stack.Screen
            name="Login"
            component={LoginScreen}
            options={{ headerShown: false }}
          />

          {/* Signup */}
          <Stack.Screen
            name="Signup"
            component={SignupScreen}
            options={{ headerShown: false }}
          />

          {/* Doctor Dashboard */}
          <Stack.Screen
            name="DoctorDashboard"
            component={DoctorDashboardScreen}
            options={{ title: "Doctor Dashboard" }}
          />

          {/* Patient Dashboard */}
          <Stack.Screen
            name="PatientDashboard"
            component={PatientDashboardScreen}
            options={{ title: "Patient Dashboard" }}
          />

          {/* Symptom Checker */}
          <Stack.Screen
            name="SymptomChecker"
            component={SymptomCheckerScreen}
            options={{ title: "AI Symptom Checker" }}
          />

          {/* Voice Screen */}
          <Stack.Screen
            name="Voice"
            component={VoiceScreen}
            options={{ title: "Voice Assistant" }} // ✅ Added
          />

          {/* Profile */}
          <Stack.Screen
            name="Profile"
            component={ProfileScreen}
            options={{ title: "Profile" }}
          />

          {/* Appointments */}
          <Stack.Screen
            name="Appointments"
            component={AppointmentsScreen}
            options={{ title: "Appointments" }}
          />

          {/* Prescriptions */}
          <Stack.Screen
            name="Prescriptions"
            component={PrescriptionsScreen}
            options={{ title: "Prescriptions" }}
          />

          {/* Medical Records */}
          <Stack.Screen
            name="MedicalRecords"
            component={MedicalRecordsScreen}
            options={{ title: "Medical Records" }}
          />
        </Stack.Navigator>
      </NavigationContainer>
    </RoleProvider>
  );
}
