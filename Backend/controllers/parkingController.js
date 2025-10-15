// controllers/parkingController.js
import Vehicle from "../models/Vehicle.js";

// Check-in vehicle
export const checkIn = async (req, res) => {
  try {
    const { plateNumber, type, slotNumber } = req.body;
    
    // Validate input
    if (!plateNumber || !type || !slotNumber) {
      return res.status(400).json({ message: "Missing required fields" });
    }
    
    // Check if vehicle already parked
    const existing = await Vehicle.findOne({ plateNumber, status: "Parked" });
    if (existing) {
      return res.status(400).json({ message: "Vehicle already parked!" });
    }

    // Create new vehicle record
    const vehicle = await Vehicle.create({ 
      plateNumber, 
      type, 
      slotNumber,
      checkInTime: new Date(),
      status: "Parked"
    });
    
    res.status(201).json({ 
      message: "Vehicle checked in successfully",
      vehicle 
    });
  } catch (error) {
    console.error("Check-in error:", error);
    res.status(500).json({ message: error.message });
  }
};

// Check-out vehicle  
export const checkOut = async (req, res) => { 
  try {
    const { plateNumber } = req.body;
    const vehicle = await Vehicle.findOne({ plateNumber, status: "Parked" });
    
    if (!vehicle) {
      return res.status(404).json({ message: "Vehicle not found or already checked out" });
    }

    vehicle.status = "CheckedOut";
    vehicle.checkOutTime = new Date();

    // Calculate parking fee (₹10 per hour)
    const duration = (vehicle.checkOutTime - vehicle.checkInTime) / (1000 * 60 * 60);
    vehicle.fee = Math.ceil(duration * 10);
    
    await vehicle.save();

    res.json({ 
      message: "Vehicle checked out successfully",
      vehicle,
      fee: vehicle.fee 
    });
  } catch (error) {
    console.error("Check-out error:", error);
    res.status(500).json({ message: error.message });
  }
};

// Get all vehicles
export const getVehicles = async (req, res) => {
  try {
    const vehicles = await Vehicle.find().sort({ checkInTime: -1 });
    res.json(vehicles);
  } catch (error) { 
    console.error("Get vehicles error:", error);
    res.status(500).json({ message: error.message });
  }
};