import User from "../models/user.model.js";
import ActivityLog from "../models/activityLog.model.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

// Register a new user
export const registerUser = async (req, res) => {
    try {
        const { name, email, password } = req.body;
        const userExists = await User.findOne({ email });
        if (userExists) {
            return res.status(400).json({ message: "User already exists" });
        }
        const hashedPassword = await bcrypt.hash(password, 10);
        const user = await User.create({
            name,
            email,
            password: hashedPassword,
        });
        // Log registration
        await ActivityLog.create({ user: user._id, action: "register", details: `User registered with email ${email}` });
        res.status(201).json({
            _id: user._id,
            name: user.name,
            email: user.email,
            isAdmin: user.isAdmin,
            token: generateToken(user._id),
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Login user
export const loginUser = async (req, res) => {
    try {
        const { email, password } = req.body;
        const user = await User.findOne({ email });
        if (user && user.isBanned) {
            return res.status(403).json({ message: "Your account has been banned. Please contact support." });
        }
        if (user && (await bcrypt.compare(password, user.password))) {
            // Log login
            await ActivityLog.create({ user: user._id, action: "login", details: `User logged in with email ${email}` });
            res.json({
                _id: user._id,
                name: user.name,
                email: user.email,
                isAdmin: user.isAdmin,
                token: generateToken(user._id),
            });
        } else {
            res.status(401).json({ message: "Invalid email or password" });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Generate JWT
const generateToken = (id) => {
    return jwt.sign({ id }, process.env.JWT_SECRET, {
        expiresIn: "30d",
    });
};

// Admin: Ban a user
export const banUser = async (req, res) => {
    try {
        // Prevent admin from banning themselves
        if (req.user && req.user._id.toString() === req.params.id) {
            return res.status(400).json({ message: "You cannot ban yourself." });
        }
        const user = await User.findById(req.params.id);
        if (!user) return res.status(404).json({ message: "User not found" });
        user.isBanned = true;
        await user.save();
        res.json({ message: "User banned" });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Admin: Unban a user
export const unbanUser = async (req, res) => {
    try {
        const user = await User.findById(req.params.id);
        if (!user) return res.status(404).json({ message: "User not found" });
        user.isBanned = false;
        await user.save();
        res.json({ message: "User unbanned" });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Admin: Reset user password
export const resetUserPassword = async (req, res) => {
    try {
        const user = await User.findById(req.params.id);
        if (!user) return res.status(404).json({ message: "User not found" });
        const { newPassword } = req.body;
        if (!newPassword) return res.status(400).json({ message: "New password required" });
        user.password = await bcrypt.hash(newPassword, 10);
        await user.save();
        res.json({ message: "Password reset successfully" });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Admin: Get user activity
export const getUserActivity = async (req, res) => {
    try {
        const user = await User.findById(req.params.id);
        if (!user) return res.status(404).json({ message: "User not found" });
        const logs = await ActivityLog.find({ user: user._id }).sort({ createdAt: -1 });
        res.json({ activity: logs });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
