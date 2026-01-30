import Captain from "../models/Captain.js";

export const deleteCaptain = async (req, res) => {
  try {
    const captain = await Captain.findById(req.params.id);

    if (!captain) {
      return res.status(404).json({ message: "Captain not found" });
    }

    await Captain.findByIdAndDelete(req.params.id);

    res.json({ message: "Captain deleted successfully" });
  } catch (error) {
    console.error("Delete captain error:", error);
    res.status(500).json({ message: "Server error" });
  }
};
