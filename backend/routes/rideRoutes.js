import express from "express";
import Ride from "../models/Ride.js";
import Captain from "../models/Captain.js"; // 🔥 IMPORTANT

const router = express.Router();

router.get("/", async (req, res) => {
  try {
    const rides = await Ride.find()
      .populate("captain", "fullname email vehicle") // safe populate
      .sort({ createdAt: -1 })
      .limit(5000);

    res.json(rides);
  } catch (err) {
    console.error("❌ ERROR in /api/rides:", err);
    res.status(500).json({
      message: "Failed to fetch rides",
      error: err.message,
    });
  }
});

export default router;
