// routes/patient.js
import express from "express";
import { protect, authorizeRoles } from "../middleware/authMiddleware.js";

const router = express.Router();

// ✅ Example: Only accessible by "patient"
router.get("/records", protect, authorizeRoles("patient"), (req, res) => {
  // In real app → Fetch records for this patient from MongoDB
  res.json({
    success: true,
    message: "Patient’s medical records fetched successfully (Patient access only)",
    patient: req.user.name, // assuming JWT stores user's name
  });
});

// ✅ New Dashboard route for patient
router.get("/dashboard", protect, authorizeRoles("patient"), (req, res) => {
  res.json({
    appointments: [
      { date: "2025-10-14", doctor: "Dr. Smith", type: "Checkup" },
      { date: "2025-10-20", doctor: "Dr. Jones", type: "Dental" },
    ],
    medicalRecords: [
      { type: "Blood Test", date: "2025-09-10" },
      { type: "X-Ray", date: "2025-09-15" },
    ],
    prescriptions: [
      { name: "Ibuprofen", dosage: "200mg", frequency: "Twice daily" },
      { name: "Vitamin D", dosage: "1000 IU", frequency: "Once daily" },
    ],
  });
});

export default router;
