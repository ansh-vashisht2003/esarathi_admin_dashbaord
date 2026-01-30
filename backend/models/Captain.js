import mongoose from "mongoose";

const captainSchema = new mongoose.Schema(
  {
    fullname: {
      firstname: String,
      lastname: String,
    },
    email: {
      type: String,
    },
    vehicle: {
      type: String,
    },
  },
  { timestamps: true }
);

const Captain = mongoose.model("Captain", captainSchema);
export default Captain;
