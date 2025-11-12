import { create } from "zustand";

export const useAdminStore = create((set) => ({
    users: [],
    fetchUsers: async () => {
        const token = localStorage.getItem("token");
        const res = await fetch("/api/admin/users", {
            headers: { Authorization: `Bearer ${token}` },
        });
        const data = await res.json();
        set({ users: data });
    },
    deleteUser: async (id) => {
        const token = localStorage.getItem("token");
        const res = await fetch(`/api/admin/users/${id}`, {
            method: "DELETE",
            headers: { Authorization: `Bearer ${token}` },
        });
        const data = await res.json();
        if (res.ok) {
            set((state) => ({ users: state.users.filter((u) => u._id !== id) }));
            return { success: true };
        }
        return { success: false, message: data.message };
    },
    fetchUserActivity: async (userId) => {
        const token = localStorage.getItem("token");
        const res = await fetch(`/api/admin/users/${userId}/activity`, {
            headers: { Authorization: `Bearer ${token}` },
        });
        const data = await res.json();
        if (res.ok) {
            return { success: true, activity: data.activity };
        }
        return { success: false, message: data.message };
    },
    resetPassword: async (userId, newPassword) => {
        const token = localStorage.getItem("token");
        const res = await fetch(`/api/admin/users/${userId}/reset-password`, {
            method: "PUT",
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify({ newPassword }),
        });
        const data = await res.json();
        if (res.ok) {
            return { success: true };
        }
        return { success: false, message: data.message };
    },
    banUser: async (userId) => {
        const token = localStorage.getItem("token");
        const res = await fetch(`/api/admin/users/${userId}/ban`, {
            method: "PUT",
            headers: { Authorization: `Bearer ${token}` },
        });
        const data = await res.json();
        if (res.ok) {
            set((state) => ({
                users: state.users.map((u) =>
                    u._id === userId ? { ...u, isBanned: true } : u
                ),
            }));
            return { success: true };
        }
        return { success: false, message: data.message };
    },
    unbanUser: async (userId) => {
        const token = localStorage.getItem("token");
        const res = await fetch(`/api/admin/users/${userId}/unban`, {
            method: "PUT",
            headers: { Authorization: `Bearer ${token}` },
        });
        const data = await res.json();
        if (res.ok) {
            set((state) => ({
                users: state.users.map((u) =>
                    u._id === userId ? { ...u, isBanned: false } : u
                ),
            }));
            return { success: true };
        }
        return { success: false, message: data.message };
    },
}));
