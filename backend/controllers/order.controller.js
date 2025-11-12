import Order from "../models/order.model.js";
import ActivityLog from "../models/activityLog.model.js";

// Create a new order
export const createOrder = async (req, res) => {
    try {
        const { orderItems, totalPrice } = req.body;
        if (!orderItems || orderItems.length === 0) {
            return res.status(400).json({ message: "No order items" });
        }

        // Decrement stock for each product in the order
        const Product = (await import("../models/product.model.js")).default;
        for (const item of orderItems) {
            // Defensive: support both 'qty' and 'quantity' keys
            const quantity = Number(item.qty ?? item.quantity);
            if (!item.product && !item._id) {
                return res.status(400).json({ message: `Order item missing product id` });
            }
            if (isNaN(quantity) || quantity <= 0) {
                return res.status(400).json({ message: `Invalid quantity for product: ${item.name || ''}` });
            }
            const product = await Product.findById(item.product || item._id);
            if (!product) {
                return res.status(404).json({ message: `Product not found: ${item.product || item._id}` });
            }
            if (product.stock < quantity) {
                return res.status(400).json({ message: `Not enough stock for product: ${product.name}` });
            }
            product.stock -= quantity;
            await product.save();
        }

        const order = new Order({
            user: req.user._id,
            orderItems,
            totalPrice,
        });
        const createdOrder = await order.save();
        // Log order placement
        await ActivityLog.create({
            user: req.user._id,
            action: "order",
            details: `Placed order #${createdOrder._id} for $${createdOrder.totalPrice}`
        });
        res.status(201).json(createdOrder);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Get orders for logged-in user
export const getMyOrders = async (req, res) => {
    try {
        const orders = await Order.find({ user: req.user._id });
        res.json(orders);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Admin: Get all orders
export const getAllOrders = async (req, res) => {
    try {
        const orders = await Order.find({}).populate('user', 'name email');
        res.json(orders);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Delete an order (user or admin)
export const deleteOrder = async (req, res) => {
    try {
        const { id } = req.params;
        const order = await Order.findById(id);
        if (!order) {
            return res.status(404).json({ message: "Order not found" });
        }
        // Only allow owner or admin to delete
        if (order.user.toString() !== req.user._id.toString() && !req.user.isAdmin) {
            return res.status(403).json({ message: "Not authorized to delete this order" });
        }
        await order.deleteOne();
        res.json({ message: "Order deleted" });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
