import mongoose from "mongoose";

const userSchema = new mongoose.Schema({
  fullname: {
    firstname: String,
    lastname: String,
  },
  email: String,
  password: String,
});

export default mongoose.model("User", userSchema);
