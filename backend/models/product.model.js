import mongoose from "mongoose";

const productSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true
    },
    price: {
        type: Number,
        required: true
    },
    image: {
        type: String,
        required: true
    },
    info: {
        type: String,
        required: true
    },
    stock: {
        type: Number,
        required: true,
        min: 0
    },
    category: {
        type: String,
        required: true,
        enum: [
            'Electronics & Gadgets',
            'Fashion & Apparel',
            'Beauty & Personal Care',
            'Home & Kitchen',
            'Fitness & Health',
            'Toys & Hobbies',
            'Books & Stationery',
            'Food & Beverages',
            'DIY & Tools'
        ]
    },
}, {
    timestamps: true
});

const Product = mongoose.model('Product', productSchema);

export default Product;