import mongoose from "mongoose";
import fs from "fs";
import dotenv from "dotenv";

dotenv.config();

// Replace with your DB name
const MONGO_URI = process.env.MONGO_URI || "mongodb://localhost:27017/e-saarathi20";

const rideSchema = new mongoose.Schema({}, { strict: false });
const Ride = mongoose.model("Ride", rideSchema, "rides");

async function exportRides() {
  try {
    await mongoose.connect(MONGO_URI);
    console.log("✅ Connected to MongoDB");

    const rides = await Ride.find().lean();
    fs.writeFileSync("rides.json", JSON.stringify(rides, null, 2));
    console.log(`🚀 Exported ${rides.length} rides to rides.json`);
  } catch (err) {
    console.error("❌ Error exporting rides:", err);
  } finally {
    await mongoose.disconnect();
    console.log("🔌 Disconnected from DB");
  }
}

exportRides();
