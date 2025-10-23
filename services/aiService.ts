import axios from "axios";
import AsyncStorage from "@react-native-async-storage/async-storage";

const API_BASE_URL = "http://192.168.43.252:5000/api/ai";

export const getHealthAdvice = async (prompt: string): Promise<string> => {
  try {
    const storedData = await AsyncStorage.getItem("user");
    const token = storedData ? JSON.parse(storedData).token : null;

    const headers: any = { "Content-Type": "application/json" };
    if (token) headers.Authorization = `Bearer ${token}`;

    const response = await axios.post(`${API_BASE_URL}/get-advice`, { prompt }, { headers });

    return response.data.advice || "No advice received from the server.";
  } catch (error: any) {
    console.error("AI Service Error:", error.response?.data || error.message);
    return "⚠️ Unable to get AI advice. Please try again later.";
  }
};

export default { getHealthAdvice };
