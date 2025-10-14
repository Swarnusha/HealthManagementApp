// server.js
import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import connectDB from "./config/db.js";

// Routes
import authRoutes from "./routes/authRoutes.js";
import doctorRoutes from "./routes/doctor.js";
import patientRoutes from "./routes/patient.js";

dotenv.config(); // ✅ Load environment variables early

const app = express();

// ✅ Middleware
app.use(cors({ origin: "*", credentials: true }));
app.use(express.json());

// ✅ Connect to MongoDB
connectDB();

// ✅ Route Setup
app.use("/api/auth", authRoutes);       // Public routes: signup/login
app.use("/api/doctor", doctorRoutes);   // Doctor routes (protected)
app.use("/api/patient", patientRoutes); // Patient routes (protected)

// ✅ Health check route
app.get("/", (req, res) => {
  res.status(200).send("✅ Backend running successfully and connected to MongoDB.");
});

// ✅ Global Error Handling (optional but recommended)
app.use((err, req, res, next) => {
  console.error("❌ Server Error:", err);
  res.status(500).json({ msg: "Internal Server Error" });
});

// ✅ Start server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));
