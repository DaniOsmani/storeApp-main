import { create } from "zustand";
import { useAuthStore } from "./auth";

export const useOrderStore = create((set, get) => ({
    orders: [],
    // Place an order
    placeOrder: async (orderItems, totalPrice) => {
        // Sanitize orderItems: ensure qty is a number and not NaN
        const sanitizedItems = orderItems.map(item => ({
            ...item,
            qty: Number(item.qty),
        }));
        // Check for invalid qty
        for (const item of sanitizedItems) {
            if (!item.name || isNaN(item.qty) || item.qty <= 0 || !item.product) {
                return { success: false, message: `Invalid order item: ${item.name || ''}` };
            }
        }
        const token = localStorage.getItem("token");
        const res = await fetch("/api/orders", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify({ orderItems: sanitizedItems, totalPrice }),
        });
        const data = await res.json();
        if (res.ok) {
            return { success: true, order: data };
        }
        return { success: false, message: data.message };
    },
    // Get logged-in user's orders
    fetchMyOrders: async () => {
        const token = localStorage.getItem("token");
        const res = await fetch("/api/orders/myorders", {
            headers: { Authorization: `Bearer ${token}` },
        });
        const data = await res.json();
        set({ orders: data });
    },
    deleteOrder: async (orderId) => {
        const token = localStorage.getItem("token");
        const res = await fetch(`/api/orders/${orderId}`, {
            method: "DELETE",
            headers: {
                Authorization: `Bearer ${token}`,
            },
        });
        const data = await res.json();
        if (res.ok) {
            set((state) => ({ orders: state.orders.filter(o => o._id !== orderId) }));
            return { success: true };
        }
        return { success: false, message: data.message };
    },
}));
