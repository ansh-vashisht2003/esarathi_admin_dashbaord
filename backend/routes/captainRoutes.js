import express from "express";
import Captain from "../models/Captain.js";
import { deleteCaptain } from "../controllers/captainController.js";
const router = express.Router();


router.get("/", async (req, res) => {
const captains = await Captain.find().sort({ createdAt: -1 });
res.json(captains);
});
router.delete("/:id", deleteCaptain); // ✅ ADD THIS LINE

export default router;