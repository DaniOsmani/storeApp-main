// Get single product by ID
export const getProductById = async (req, res) => {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
        return res.status(404).json({ success: false, message: "Invalid Product Id" });
    }
    try {
        const product = await Product.findById(id);
        if (!product) {
            return res.status(404).json({ success: false, message: "Product not found" });
        }
        res.status(200).json({ success: true, data: product });
    } catch (error) {
        res.status(500).json({ success: false, message: "Server Error" });
    }
};
import Product from "../models/product.model.js";
import mongoose from "mongoose";


export const getProducts = async (req, res) => {
    const pageSize = Number(req.query.pageSize) || 9; // Default page size
    const page = Number(req.query.page) || 1; // Default to page 1 if no page query is provided
    const category = req.query.category;

    // Build filter object
    let filter = {};
    if (category && category !== 'All') {
        filter.category = category;
    }

    try {
        const count = await Product.countDocuments(filter); // Count total number of products for filter
        const products = await Product.find(filter)
            .limit(pageSize)
            .skip(pageSize * (page - 1)); // Skip based on current page

        res.status(200).json({
            success: true,
            data: products,
            page, // Current page number
            pages: Math.ceil(count / pageSize), // Total number of pages
        });
    } catch (error) {
        console.log("Error fetching products:", error.message);
        res.status(500).json({ success: false, message: "Server Error" });
    }
};


export const createProduct = async (req, res) => {
    console.log('Received product data:', req.body);
    let { name, price, image, info, stock, category } = req.body;

    // Debug: log types and values
    console.log('Types:', {
        name: typeof name,
        price: typeof price,
        image: typeof image,
        info: typeof info,
        stock: typeof stock,
        category: typeof category
    });

    // Trim and validate info
    if (typeof info === 'string') info = info.trim();
    if (typeof category === 'string') category = category.trim();

    // Convert price and stock to numbers
    price = Number(price);
    stock = Number(stock);

    // List of allowed categories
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

    // Enhanced validation: all fields required, info not empty, stock >= 0, price > 0, valid category
    if (!name || !image || !info || info.length === 0 || isNaN(price) || isNaN(stock) || price <= 0 || stock < 0 || !category || !allowedCategories.includes(category)) {
        console.log('Validation failed', { name, price, image, info, stock, category });
        return res.status(400).json({ success: false, message: "Please provide all fields with valid values (info must not be empty, price > 0, stock >= 0, valid category)", debug: { name, price, image, info, stock, category } });
    }

    const newProduct = new Product({
        name,
        price,
        image,
        info,
        stock,
        category
    });

    try {
        await newProduct.save();
        res.status(201).json({ success: true, data: newProduct });
    } catch (error) {
        console.error("Error in Create product:", error.message, error);
        res.status(500).json({ success: false, message: error.message || "Server Error", error });
    }
}

export const updateProduct = async (req, res) => {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
        return res.status(404).json({ success: false, message: "Invalid Product Id" });
    }

    // Extract and sanitize fields
    const { name, price, image, info, stock, category } = req.body;

    // Only update fields that are provided, and convert price/stock to numbers
    const updateFields = {};
    if (name !== undefined) updateFields.name = name;
    if (price !== undefined) updateFields.price = Number(price);
    if (image !== undefined) updateFields.image = image;
    if (info !== undefined) updateFields.info = info;
    if (stock !== undefined) updateFields.stock = Number(stock);
    if (category !== undefined) updateFields.category = category;

    // Validate category if provided
    if (category !== undefined) {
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
        if (!allowedCategories.includes(category)) {
            return res.status(400).json({ success: false, message: "Invalid category" });
        }
    }

    try {
        const updatedProduct = await Product.findByIdAndUpdate(id, updateFields, { new: true });
        res.status(200).json({ success: true, data: updatedProduct });
    } catch (error) {
        res.status(500).json({ success: false, message: "Server Error" });
    }
};

export const deleteProduct =  async (req,res) => {
    const {id} = req.params;
    if(!mongoose.Types.ObjectId.isValid(id)) {
        return res.status(404).json({ success: false, message: "Invalid Product Id"});
    }

    try{
        await Product.findByIdAndDelete(id);
        res.status(200).json({ success: true, message: "Product deleted"});
    } catch (error) {
        console.log("error in deleting product:", error.message);
        res.status(500).json({ success: false, message: "Server Error"});
    }
}