import express from "express";
import mongoose from "mongoose";
import cors from "cors";
import dotenv from "dotenv";
import captainRoutes from "./routes/captainRoutes.js";
dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

mongoose
  .connect(process.env.DB_CONNECT)
  .then(() => console.log("✅ MongoDB Connected:", mongoose.connection.name))
  .catch((err) => console.error("❌ MongoDB Error:", err));

import rideRoutes from "./routes/rideRoutes.js";
app.use("/api/rides", rideRoutes);
app.use("/api/captains", captainRoutes); // ✅ MUST EXIST
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
});
