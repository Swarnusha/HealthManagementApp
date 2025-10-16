import axios from "axios";
import AsyncStorage from "@react-native-async-storage/async-storage";

// ⚠️ Replace this with your local or deployed backend URL
// Example for local testing: use your computer's IPv4 from `ipconfig`
const API_BASE_URL = "http://192.168.43.252:5000/api"; // Update this to your backend IP

// Create axios instance
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: { "Content-Type": "application/json" },
});

// ✅ Register User
export const registerUser = async (userData: any) => {
  const res = await api.post("/auth/register", userData);
  const { user, token } = res.data;
  await AsyncStorage.setItem("user", JSON.stringify({ user, token }));
  return res.data;
};

// ✅ Login User
export const loginUser = async (userData: any) => {
  const res = await api.post("/auth/login", userData);
  const { user, token } = res.data;
  await AsyncStorage.setItem("user", JSON.stringify({ user, token }));
  return res.data;
};

// ✅ Logout User
export const logoutUser = async () => {
  await AsyncStorage.removeItem("user");
};

// ✅ Get Stored User
export const getStoredUser = async () => {
  const data = await AsyncStorage.getItem("user");
  return data ? JSON.parse(data) : null;
};

// ✅ Get Token
export const getStoredToken = async () => {
  const data = await AsyncStorage.getItem("user");
  return data ? JSON.parse(data).token : null;
};

// ✅ Password Recovery
export const sendResetToken = async (email: string) => {
  const res = await api.post("/auth/forgot-password", { email });
  return res.data;
};

export const resetPassword = async (token: string, password: string) => {
  const res = await api.post("/auth/reset-password", { token, password });
  return res.data;
};

// ✅ Voice Advice (if your backend supports AI/voice)
export const sendVoiceText = async (text: string) => {
  const token = await getStoredToken();
  const res = await api.post(
    "/ai/voice",
    { text },
    { headers: { Authorization: `Bearer ${token}` } }
  );
  return res.data;
};

export default {
  registerUser,
  loginUser,
  logoutUser,
  getStoredUser,
  getStoredToken,
  sendResetToken,
  resetPassword,
  sendVoiceText,
};
