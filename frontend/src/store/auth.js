import { create } from "zustand";

export const useAuthStore = create((set) => ({
    user: JSON.parse(localStorage.getItem("user")) || null,
    token: localStorage.getItem("token") || null,

    register: async (name, email, password) => {
        const res = await fetch("/api/users/register", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ name, email, password }),
        });
        const data = await res.json();
        if (data.token) {
            localStorage.setItem("user", JSON.stringify(data));
            localStorage.setItem("token", data.token);
            set({ user: data, token: data.token });
            return { success: true };
        }
        return { success: false, message: data.message };
    },

    login: async (email, password) => {
        const res = await fetch("/api/users/login", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ email, password }),
        });
        const data = await res.json();
        if (data.token) {
            localStorage.setItem("user", JSON.stringify(data));
            localStorage.setItem("token", data.token);
            set({ user: data, token: data.token });
            return { success: true };
        }
        return { success: false, message: data.message };
    },

    logout: () => {
        localStorage.removeItem("user");
        localStorage.removeItem("token");
        set({ user: null, token: null });
    },
}));
