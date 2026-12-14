// routes/doctor.js
import express from "express";
import { protect, authorizeRoles } from "../middleware/authMiddleware.js";

const router = express.Router();

// ✅ Example route: only accessible by doctor
router.get("/patients", protect, authorizeRoles("doctor"), (req, res) => {
  // You can later fetch patients from MongoDB based on doctor ID here
  res.json({
    success: true,
    message: "List of patients fetched successfully (Doctor access only)",
    doctor: req.user.name, // assuming JWT includes name
  });
});

// ✅ New Dashboard route
router.get("/dashboard", protect, authorizeRoles("doctor"), (req, res) => {
  res.json({
    heartRate: 76,
    weeklySteps: [5000, 7000, 4000, 8000, 9000, 10000, 7500],
    sleepData: {
      deep: 40,
      light: 35,
      awake: 25,
    },
  });
});

export default router;
