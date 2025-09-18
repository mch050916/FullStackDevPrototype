/** 
 * InventoryItems schema
 */

const mongoose = require('mongoose');

const inventorySchema = new mongoose.Schema({
    inventoryId: {
        type: String,
        required: true,
        unique: true,
        match: /^I-\d{5}$/,
        default: function() {
            // Generate inventoryId in format I-XXXXX
            const count = Math.floor(Math.random() * 99999) + 1;
            return `I-${count.toString().padStart(5, '0')}`;
        }
    },
    userId: {
        type: String,
        required: true,
        ref: 'User',
        match: /^U-\d{5}$/
    },
    ingredientName: {
        type: String,
        required: true,
        trim: true,
        minlength: 2,
        maxlength: 50,
        match: [/^[a-zA-Z\s\-]+$/, 'Ingredient name can only contain letters, spaces, and hyphens']
    },
    quantity: {
        type: Number,
        required: true,
        min: 0.01,
        max: 9999
    },
    unit: {
        type: String,
        required: true,
        enum: ['pieces', 'kg', 'g', 'liters', 'ml', 'cups', 'tbsp', 'tsp', 'dozen']
    },
    category: {
        type: String,
        required: true,
        enum: ['Vegetables', 'Fruits', 'Meat', 'Dairy', 'Grains', 'Spices', 'Beverages', 'Frozen', 'Canned', 'Other']
    },
    purchaseDate: {
        type: Date,
        required: true,
        validate: {
            validator: function(date) {
                return date <= new Date();
            },
            message: 'Purchase date cannot be in the future'
        }
    },
    expirationDate: {
        type: Date,
        required: true,
        validate: {
            validator: function(date) {
                return date > this.purchaseDate;
            },
            message: 'Expiration date must be after purchase date'
        }
    },
    location: {
        type: String,
        required: true,
        enum: ['Fridge', 'Freezer', 'Pantry', 'Counter', 'Cupboard']
    },
    cost: {
        type: Number,
        required: true,
        min: 0.01,
        max: 999.99,
        set: function(value) {
            return Math.round(value * 100) / 100; // Round to 2 decimal places
        }
    },
    createdDate: {
        type: Date,
        required: true,
        default: Date.now,
        validate: {
            validator: function(date) {
                return date <= new Date();
            },
            message: 'Created date cannot be in the future'
        }
    }
}, {
    timestamps: true
});

// Method to check if expiring soon
inventorySchema.methods.isExpiringSoon = function(days = 7) {
    const today = new Date();
    const expirationDate = new Date(this.expirationDate);
    const diffTime = expirationDate - today;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays <= days && diffDays >= 0;
};

// Method to check if expired
inventorySchema.methods.isExpired = function() {
    const today = new Date();
    const expirationDate = new Date(this.expirationDate);
    return expirationDate < today;
};

// Method to check if low stock
inventorySchema.methods.isLowStock = function(threshold = 2) {
    return this.quantity <= threshold;
};

// Method to get inventory summary
inventorySchema.methods.getSummary = function() {
    return {
        inventoryId: this.inventoryId,
        userId: this.userId,
        ingredientName: this.ingredientName,
        quantity: this.quantity,
        unit: this.unit,
        category: this.category,
        location: this.location,
        cost: this.cost,
        purchaseDate: this.purchaseDate,
        expirationDate: this.expirationDate,
        isExpired: this.isExpired(),
        isExpiringSoon: this.isExpiringSoon(),
        isLowStock: this.isLowStock(),
        createdDate: this.createdDate
    };
};

const InventoryItems = mongoose.model('InventoryItems', inventorySchema);

module.exports = InventoryItems;
