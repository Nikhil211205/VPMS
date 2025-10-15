  import Vehicle from "../models/Vehicle.js";
  const API_BASE = "http://localhost:5000/api/parking";

  // Check-in vehicle
  export const checkIn = async (req, res) => {
    try {
      const { plateNumber, type, slotNumber } = req.body;
      const existing = await Vehicle.findOne({ plateNumber, status: "Parked" });
      if (existing) return res.status(400).json({ message: "Vehicle already parked!" });

      const vehicle = await Vehicle.create({ plateNumber, type, slotNumber });
      res.status(201).json(vehicle);
    } catch (error) {
      res.status(500).json({ message: error.message });
    }
  };

  // Check-out vehicle  
  export const checkOut = async (req, res) => { 
    try {
      const { plateNumber } = req.body;
      const vehicle = await Vehicle.findOne({ plateNumber, status: "Parked" });
      if (!vehicle) return res.status(404).json({ message: "Vehicle not found" });

      vehicle.status = "CheckedOut";
      vehicle.checkOutTime = new Date();

      // Simple parking fee logic
      const duration = (vehicle.checkOutTime - vehicle.checkInTime) / (1000 * 60 * 60);
      vehicle.fee = Math.ceil(duration * 10); // ₹10 per hour
      await vehicle.save();

      res.json(vehicle);
    } catch (error) {
      res.status(500).json({ message: error.message });
    }
  };

  // Get all parked vehicles
  export const getVehicles = async (req, res) => {
    try {
      const vehicles = await Vehicle.find();
      res.json(vehicles);
    } catch (error) { 
      res.status(500).json({ message: error.message });
    }
  };
