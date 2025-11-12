import express from "express";
import { createOrder, getMyOrders, getAllOrders, deleteOrder } from "../controllers/order.controller.js";
import { protect, admin } from "../middleware/auth.js";

const router = express.Router();

// Create order
router.post("/", protect, createOrder);

// Get logged-in user's orders
router.get("/myorders", protect, getMyOrders);

// Admin: Get all orders
router.get("/", protect, admin, getAllOrders);

// Delete an order (user or admin)
router.delete("/:id", protect, deleteOrder);

export default router;
