    import express from "express";
    import dotenv from "dotenv";
    import cors from "cors";
    import connectDB from "./config/db.js";
    import parkingRoutes from "./routes/parkingRoutes.js";
    import authRoutes from "./routes/authRoutes.js";  // <-- .js extension required

    dotenv.config();
    connectDB();

    const app = express();
    app.use(cors());
    app.use(express.json());

    // Routes
    app.use("/api/parking", parkingRoutes);
    app.use("/api/auth", authRoutes);
        
    const PORT = process.env.PORT || 5000;
    app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
