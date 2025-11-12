import { create } from "zustand";

export const useProductStore = create((set) => ({
    products: [],                   // Array to hold products
    pages: 1,                       // Total number of pages
    currentPage: 1,                 // Current page number
    cart: JSON.parse(localStorage.getItem("cart")) || [],

    addToCart: (product) => {
        set((state) => {
            const exists = state.cart.find((item) => item._id === product._id);
            let updatedCart;

            if (exists) {
                // Increment quantity if the product is already in the cart
                updatedCart = state.cart.map((item) =>
                    item._id === product._id ? { ...item, quantity: item.quantity + 1 } : item
                );
            } else {
                // Add new product to the cart
                updatedCart = [...state.cart, { ...product, quantity: 1 }];
            }

            // Save cart to localStorage
            localStorage.setItem("cart", JSON.stringify(updatedCart));
            return { cart: updatedCart };
        });
    },

    removeFromCart: (productId) => {
        set((state) => {
            const updatedCart = state.cart.filter((item) => item._id !== productId);

            // Save cart to localStorage
            localStorage.setItem("cart", JSON.stringify(updatedCart));
            return { cart: updatedCart };
        });
    },

    updateCartQuantity: (productId, quantity) => {
        set((state) => {
            const updatedCart = state.cart.map((item) =>
                item._id === productId ? { ...item, quantity } : item
            );

            // Save cart to localStorage
            localStorage.setItem("cart", JSON.stringify(updatedCart));
            return { cart: updatedCart };
        });
    },

    setProducts: (products) => set({ products }),

    // Create a new product
    createProduct: async (newProduct) => {
        // Sanitize and validate price/stock/category
        const price = Number(newProduct.price);
        const stock = Number(newProduct.stock);
        const category = newProduct.category;
        const allowedCategories = [
            'Electronics & Gadgets',
            'Fashion & Apparel',
            'Beauty & Personal Care',
            'Home & Kitchen',
            'Fitness & Health',
            'Toys & Hobbies',
            'Books & Stationery',
            'Food & Beverages',
            'DIY & Tools'
        ];
        if (
            !newProduct.name ||
            isNaN(price) ||
            !newProduct.image ||
            !newProduct.info ||
            isNaN(stock) ||
            !category ||
            !allowedCategories.includes(category)
        ) {
            console.log('Validation failed on frontend', newProduct);
            return { success: false, message: "Please fill in all fields with valid values and select a valid category." };
        }
        const token = localStorage.getItem("token");
        const res = await fetch("/api/products", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                ...(token ? { Authorization: `Bearer ${token}` } : {}),
            },
            body: JSON.stringify({
                ...newProduct,
                price,
                stock,
                category,
            }),
        });
        const data = await res.json();
        console.log('Backend response:', data);
        if (!data.success) {
            return { success: false, message: data.message };
        }
        // Refetch products to ensure pagination and list are up to date
        await set((state) => { state.fetchProducts && state.fetchProducts(); return {}; });
        return { success: true, message: "Product created successfully!" };
    },

    // Fetch products with pagination
    fetchProducts: async (page = 1, pageSize = 9, category = 'All') => {
        let url = `/api/products?page=${page}&pageSize=${pageSize}`;
        if (category && category !== 'All') {
            url += `&category=${encodeURIComponent(category)}`;
        }
        const res = await fetch(url);
        const data = await res.json();
        set({
            products: data.data,      // Products for the current page
            pages: data.pages,        // Total number of pages
            currentPage: page,        // Update current page
        });
    },

    // Delete a product
    deleteProduct: async (pid) => {
        const token = localStorage.getItem("token");
        const res = await fetch(`/api/products/${pid}`, {
            method: "DELETE",
            headers: token ? { Authorization: `Bearer ${token}` } : {},
        });
        const data = await res.json();
        if (!data.success) {
            return { success: false, message: data.message };
        }
        set((state) => ({
            products: state.products.filter(product => product._id !== pid),
        }));
        return { success: true, message: data.message };
    },

    // Update a product
    updateProduct: async (pid, updatedProduct) => {
        // Sanitize and validate price/stock/category
        const price = Number(updatedProduct.price);
        const stock = Number(updatedProduct.stock);
        const category = updatedProduct.category;
        const allowedCategories = [
            'Electronics & Gadgets',
            'Fashion & Apparel',
            'Beauty & Personal Care',
            'Home & Kitchen',
            'Fitness & Health',
            'Toys & Hobbies',
            'Books & Stationery',
            'Food & Beverages',
            'DIY & Tools'
        ];
        if (
            !updatedProduct.name ||
            isNaN(price) ||
            !updatedProduct.image ||
            !updatedProduct.info ||
            isNaN(stock) ||
            !category ||
            !allowedCategories.includes(category)
        ) {
            return { success: false, message: "Please fill in all fields with valid values and select a valid category." };
        }
        const payload = {
            ...updatedProduct,
            price,
            stock,
            category,
        };
        console.log('Updating product:', payload);
        const token = localStorage.getItem("token");
        const res = await fetch(`/api/products/${pid}`, {
            method: "PUT",
            headers: {
                "Content-Type": "application/json",
                ...(token ? { Authorization: `Bearer ${token}` } : {}),
            },
            body: JSON.stringify(payload),
        });
        const data = await res.json();
        console.log('Backend update response:', data);
        if (!data.success) return { success: false, message: data.message };
        set((state) => ({
            products: state.products.map((product) => 
                product._id === pid ? data.data : product
            ),
        }));
        return { success: true, message: data.message };
    },

    // Clear the cart
    clearCart: () => {
        set(() => {
            localStorage.removeItem("cart");
            return { cart: [] };
        });
    },
}));
