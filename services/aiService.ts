// services/aiService.ts
import axios from "axios";
import AsyncStorage from "@react-native-async-storage/async-storage";

// ⚠️ Replace this with your actual backend IP or deployed URL
const API_BASE_URL = "http://192.168.43.252:5000/api/ai"; // Example: local network backend

// 🧠 Get AI health advice from backend
export const getHealthAdvice = async (prompt: string): Promise<string> => {
  try {
    // 🔐 Get stored token (if authentication is enabled)
    const storedData = await AsyncStorage.getItem("user");
    const token = storedData ? JSON.parse(storedData).token : null;

    const headers = token
      ? { Authorization: `Bearer ${token}` }
      : { "Content-Type": "application/json" };

    const response = await axios.post(
      `${API_BASE_URL}/get-advice`,
      { prompt },
      { headers }
    );

    return response.data.advice || "No advice received from the server.";
  } catch (error: any) {
    console.error("AI Service Error:", error.message);
    return "⚠️ Unable to get AI advice. Please try again later.";
  }
};

export default {
  getHealthAdvice,
};
