import express from "express";
import User from "../models/user.model.js";
import { protect, admin } from "../middleware/auth.js";
import { banUser, unbanUser, resetUserPassword, getUserActivity } from "../controllers/user.controller.js";

const router = express.Router();

// Get all users (admin only)
router.get("/", protect, admin, async (req, res) => {
    try {
        const users = await User.find().select("-password");
        res.json(users);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Delete a user (admin only)
router.delete("/:id", protect, admin, async (req, res) => {
    try {
        await User.findByIdAndDelete(req.params.id);
        res.json({ message: "User deleted" });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Ban a user (admin only)
router.put("/:id/ban", protect, admin, banUser);
// Unban a user (admin only)
router.put("/:id/unban", protect, admin, unbanUser);
// Reset user password (admin only)
router.put("/:id/reset-password", protect, admin, resetUserPassword);
// Get user activity (admin only)
router.get("/:id/activity", protect, admin, getUserActivity);

export default router;
