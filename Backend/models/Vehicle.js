  import mongoose from "mongoose";

const vehicleSchema = new mongoose.Schema({
  plateNumber: { type: String, required: true, unique: true },
 type: { 
  type: String, 
  required: true,
    enum: ['Car', 'Bike', 'Truck'] // ✅ Capitalized to match frontend
}, // <-- added "truck"
  slotNumber: { type: Number, required: true },
  checkInTime: { type: Date, default: Date.now },
  checkOutTime: { type: Date },
  fee: { type: Number, default: 0 },
  status: { type: String, enum: ["Parked", "CheckedOut"], default: "Parked" },
});


  const Vehicle = mongoose.model("Vehicle", vehicleSchema);
  export default Vehicle;
