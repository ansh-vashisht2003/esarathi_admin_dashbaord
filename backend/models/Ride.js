import mongoose from "mongoose";

const rideSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
    captain: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Captain", // 🔥 must match model name
    },

    pickup: String,
    destination: String,

    pickup_location: {
      lat: Number,
      lng: Number,
    },
    destination_location: {
      lat: Number,
      lng: Number,
    },

    distance: Number,
    duration: Number,
    fare: Number,
    status: String,
    vehicleType: String,
    otp: String,
  },
  { timestamps: true }
);

const Ride = mongoose.model("Ride", rideSchema);
export default Ride;
