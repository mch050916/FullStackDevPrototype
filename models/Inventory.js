const mongoose = require('mongoose');

/**
 * Inventory Schema 
 */
const inventorySchema = new mongoose.Schema({
    // Auto-generated unique identifier in I-XXXXX format
    inventoryId: {
        type: String,
        required: true,
        unique: true,
        match: /^I-\d{5}$/, 
        default: function() {
            const count = Math.floor(Math.random() * 100000);
            return `I-${count.toString().padStart(5, '0')}`;
        }
    },
    
    userId: {
        type: String,
        required: true,
        ref: 'User',
        match: /^U-\d{5}$/ // Must match User's userId format
    },
    
    ingredientName: {
        type: String,
        required: true,
        minlength: 2,
        maxlength: 50,
        match: /^[a-zA-Z\s\-]+$/ // Only letters, spaces, and hyphens allowed
    },
    
    quantity: {
        type: Number,
        required: true,
        min: 0.01, // Must be greater than 0
        max: 9999 // Maximum quantity limit
    },
    
    // Measurement unit 
    unit: {
        type: String,
        required: true,
        enum: ['pieces', 'kg', 'g', 'liters', 'ml', 'cups', 'tbsp', 'tsp', 'dozen']
    },
    
    // Food categories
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
                // purchase date shouldn't be in the future 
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
                //expiration date must be after purchase date
                return date > this.purchaseDate;
            },
            message: 'Expiration date must be after purchase date'
        }
    },
    
    // Storage location
    location: {
        type: String,
        required: true,
        enum: ['Fridge', 'Freezer', 'Pantry', 'Counter', 'Cupboard']
    },
    
    cost: {
        type: Number,
        required: true,
        min: 0.01, // Minimum cost of $0.01
        max: 999.99, // Maximum cost of $999.99
        set: function(value) {
            // Round to 2 decimal places
            return Math.round(value * 100) / 100;
        }
    },
    
    createdDate: {
        type: Date,
        required: true,
        default: Date.now, // Current date 
        validate: {
            validator: function(date) {
                // Created date cant be in the future
                return date <= new Date();
            },
            message: 'Created date cannot be in the future'
        }
    }
});

/**
 * Indexes for better query performance 
 */
inventorySchema.index({ inventoryId: 1 }); 
inventorySchema.index({ userId: 1 }); 
inventorySchema.index({ category: 1 }); 
inventorySchema.index({ expirationDate: 1 }); 
inventorySchema.index({ location: 1 }); 

/**
 *  Virtual field to check if the item is expired by comapring current data to expiration date 
 */
inventorySchema.virtual('isExpired').get(function() {
    return this.expirationDate < new Date();
});

/**
 * virtual field to check if the item is expiring in 3 days
 */
inventorySchema.virtual('expiresSoon').get(function() {
    const threeDaysFromNow = new Date();
    threeDaysFromNow.setDate(threeDaysFromNow.getDate() + 3);
    return this.expirationDate <= threeDaysFromNow && this.expirationDate > new Date();
});

module.exports = mongoose.model('Inventory', inventorySchema);
