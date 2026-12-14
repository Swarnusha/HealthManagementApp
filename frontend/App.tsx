import React from "react";
import { View, ActivityIndicator } from "react-native";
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
import VoiceScreen from "./screens/VoiceScreen";
import ForgetPasswordScreen from "./screens/ForgetPasswordScreen";
import ResetPasswordScreen from "./screens/ResetPasswordScreen";
import DoctorAppointmentsScreen from "./screens/DoctorAppointmentsScreen";
// Context
import { RoleProvider, useRole } from "./context/RoleContext";
import { AppointmentsProvider } from "./context/AppointmentContext";

const Stack = createNativeStackNavigator();

function AppNavigator() {
  const { loading } = useRole();

  if (loading) {
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  return (
    <Stack.Navigator initialRouteName="Login">
      {/* Auth Stack */}
      <Stack.Screen
        name="Login"
        component={LoginScreen}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="Signup"
        component={SignupScreen}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="ResetPassword"
        component={ResetPasswordScreen}
        options={{ title: "Reset Password" }}
      />

      {/* App Stack */}
      <Stack.Screen
        name="DoctorDashboard"
        component={DoctorDashboardScreen}
        options={{ title: "Doctor Dashboard" }}
      />
      <Stack.Screen
        name="PatientDashboard"
        component={PatientDashboardScreen}
        options={{ title: "Patient Dashboard" }}
      />
      <Stack.Screen
        name="SymptomChecker"
        component={SymptomCheckerScreen}
        options={{ title: "AI Symptom Checker" }}
      />
      <Stack.Screen
        name="Voice"
        component={VoiceScreen}
        options={{ title: "Voice Assistant" }}
      />
      <Stack.Screen
        name="Profile"
        component={ProfileScreen}
        options={{ title: "Profile" }}
      />
      <Stack.Screen
        name="Appointments"
        component={AppointmentsScreen}
        options={{ title: "Appointments" }}
      />
      <Stack.Screen
        name="Prescriptions"
        component={PrescriptionsScreen}
        options={{ title: "Prescriptions" }}
      />
      <Stack.Screen
        name="MedicalRecords"
        component={MedicalRecordsScreen}
        options={{ title: "Medical Records" }}
      />
      <Stack.Screen
  name="ForgetPassword"
  component={ForgetPasswordScreen}
  options={{ headerShown: false }}
/>
<Stack.Screen name="DoctorAppointments" component={DoctorAppointmentsScreen} />
    </Stack.Navigator>
  );
}

export default function App() {
  const linking = {
    prefixes: ["healthapp://"],
    config: {
      screens: {
        ResetPassword: "reset-password/:token",
        Login: "login",
        Signup: "signup",
        DoctorDashboard: "doctor-dashboard",
        PatientDashboard: "patient-dashboard",
        SymptomChecker: "symptom-checker",
        Voice: "voice",
        Profile: "profile",
        Appointments: "appointments",
        Prescriptions: "prescriptions",
        MedicalRecords: "medical-records",
      },
    },
  };

  return (
    <RoleProvider>
      <AppointmentsProvider>
        <NavigationContainer linking={linking}>
          <AppNavigator />
        </NavigationContainer>
      </AppointmentsProvider>
    </RoleProvider>
  );
}
