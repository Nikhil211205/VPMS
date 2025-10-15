import express from "express";
import { checkIn, checkOut, getVehicles } from "../controllers/parkingController.js";

const router = express.Router();

router.post("/checkin", checkIn);
router.post("/checkout", checkOut);
router.get("/vehicles", getVehicles);

export default router;
    