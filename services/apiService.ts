// services/apiService.ts
import axios from "axios";
import AsyncStorage from "@react-native-async-storage/async-storage";

const API_BASE_URL = "http://192.168.43.252:5000";

const api = axios.create({
  baseURL: API_BASE_URL + "/api",
  headers: { "Content-Type": "application/json" },
});

// ------------------- TOKEN INTERCEPTOR -------------------
api.interceptors.request.use(
  async (config) => {
    try {
      const data = await AsyncStorage.getItem("user");
      const token = data ? JSON.parse(data).token : null;
      if (token && config.headers) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    } catch (err) {
      console.error("Error retrieving token for request:", err);
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// ------------------- AUTH -------------------
export const registerUser = async (userData: any) => {
  const res = await api.post("/auth/signup", userData);
  const { user, token } = res.data;
  await AsyncStorage.setItem("user", JSON.stringify({ user, token }));
  return { user, token };
};

export const loginUser = async (userData: any) => {
  const res = await api.post("/auth/login", userData);
  const { user, token } = res.data;
  await AsyncStorage.setItem("user", JSON.stringify({ user, token }));
  return { user, token };
};

export const logoutUser = async () => {
  await AsyncStorage.removeItem("user");
};

export const getStoredUser = async () => {
  const data = await AsyncStorage.getItem("user");
  return data ? JSON.parse(data).user : null;
};

export const getStoredToken = async () => {
  const data = await AsyncStorage.getItem("user");
  return data ? JSON.parse(data).token : null;
};

// ------------------- PASSWORD -------------------
export const sendResetToken = async (email: string) => {
  const res = await api.post("/auth/forgot-password", { email });
  return res.data;
};

export const resetPassword = async (token: string, password: string) => {
  const res = await api.post(`/auth/reset-password/${token}`, { password });
  return res.data;
};

// ------------------- AI & VOICE -------------------
export const sendVoiceText = async (text: string) => {
  const res = await api.post("/ai/voice", { text });
  return res.data;
};

export const sendSymptomAdvice = async (symptoms: string) => {
  const res = await api.post("/ai/symptoms", { symptoms });
  return res.data;
};

// ------------------- GENERIC GET / POST -------------------
export const get = async (url: string) => {
  const token = await getStoredToken();
  const headers = token ? { Authorization: `Bearer ${token}` } : {};
  const res = await api.get(url, { headers });
  return res.data;
};

export const post = async (url: string, data: any, isFormData: boolean = false) => {
  const token = await getStoredToken();
  const headers: any = {
    ...(isFormData
      ? { "Content-Type": "multipart/form-data" }
      : { "Content-Type": "application/json" }),
    ...(token && { Authorization: `Bearer ${token}` }),
  };
  const res = await api.post(url, data, { headers });
  return res.data;
};

// ------------------- DOCTOR APPOINTMENTS -------------------
export const getDoctorAppointments = async (doctorName: string) => {
  if (!doctorName) throw new Error("Doctor name is required");

  try {
    const token = await getStoredToken();
    const headers = token ? { Authorization: `Bearer ${token}` } : {};
    const encodedName = encodeURIComponent(doctorName.trim());
    const res = await api.get(`/appointments/doctor/${encodedName}`, { headers });
    return res.data; // { success: true, appointments: [...] }
  } catch (err: any) {
    console.error("Error fetching doctor appointments:", err.response?.data || err.message);
    throw new Error(err.response?.data?.msg || "Failed to fetch doctor appointments");
  }
};

// ------------------- DOCTOR PATIENT LIST -------------------
export const getDoctorPatients = async (doctorName: string) => {
  if (!doctorName) throw new Error("Doctor name is required");

  try {
    const token = await getStoredToken();
    const headers = token ? { Authorization: `Bearer ${token}` } : {};
    const encodedName = encodeURIComponent(doctorName.trim());

    const res = await api.get(`/appointments/doctor/${encodedName}`, { headers });
    // Expecting backend: { success: true, patients: [...] }
    return res.data; 
  } catch (err: any) {
    console.error("Error fetching doctor patients:", err.response?.data || err.message);
    throw new Error(err.response?.data?.msg || "Failed to fetch doctor patients");
  }
};

// ------------------- DEFAULT EXPORT -------------------
export default {
  API_BASE_URL,
  registerUser,
  loginUser,
  logoutUser,
  getStoredUser,
  getStoredToken,
  sendResetToken,
  resetPassword,
  sendVoiceText,
  sendSymptomAdvice,
  get,
  post,
  getDoctorAppointments,
  getDoctorPatients,
};
