import express from "express";
import { checkIn, checkOut, getVehicles } from "../controllers/parkingController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

// All routes are protected - require authentication
router.post("/checkin", protect, checkIn);
router.post("/checkout", protect, checkOut);
router.get("/vehicles", protect, getVehicles);

export default router;