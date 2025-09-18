const mongoose = require('mongoose');

/**
 * Recipe Schema
 */
const recipeSchema = new mongoose.Schema({
    // Auto-generated unique identifier in R-XXXXX format
    recipeId: {
        type: String,
        required: true,
        unique: true,
        match: /^R-\d{5}$/, // Regex ensures format R-XXXXX where X is a digit
        default: function() {
            const count = Math.floor(Math.random() * 100000);
            return `R-${count.toString().padStart(5, '0')}`;
        }
    },
    
    userId: {
        type: String,
        required: true,
        ref: 'User',
        match: /^U-\d{5}$/
    },
    
    title: {
        type: String,
        required: true,
        minlength: 3,
        maxlength: 100,
        trim: true 
    },
    
    chef: {
        type: String,
        required: true,
        minlength: 2,
        maxlength: 50,
        match: /^[a-zA-Z\s\-']+$/ // Only letters, spaces, hyphens, and apostrophes
    },
    
    ingredients: {
        type: [String], // Array of strings
        required: true,
        validate: {
            validator: function(ingredients) {
                // Custom validation: 1-20 ingredients, each with at least 3 characters
                return ingredients.length >= 1 && 
                       ingredients.length <= 20 && 
                       ingredients.every(ingredient => ingredient.length >= 3);
            },
            message: 'Ingredients must contain 1-20 items, each with at least 3 characters'
        }
    },
    
    instructions: {
        type: [String], 
        required: true,
        validate: {
            validator: function(instructions) {
                // Custom validation: 1-15 instruction steps, each with at least 10 characters
                return instructions.length >= 1 && 
                       instructions.length <= 15 && 
                       instructions.every(instruction => instruction.length >= 10);
            },
            message: 'Instructions must contain 1-15 steps, each with at least 10 characters'
        }
    },
    
    mealType: {
        type: String,
        required: true,
        enum: ['Breakfast', 'Lunch', 'Dinner', 'Snack'] 
    },
    
    cuisineType: {
        type: String,
        required: true,
        enum: ['Italian', 'Asian', 'Mexican', 'American', 'French', 'Indian', 'Mediterranean', 'Other']
    },
    
    prepTime: {
        type: Number,
        required: true,
        min: 1,
        max: 480
    },
    
    difficulty: {
        type: String,
        required: true,
        enum: ['Easy', 'Medium', 'Hard']
    },
    
    servings: {
        type: Number,
        required: true,
        min: 1,
        max: 20
    },
    
    createdDate: {
        type: Date,
        required: true,
        default: Date.now, // current date 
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
 * This make sure each user can only have 1 recipe with the same title 
 */
recipeSchema.index({ userId: 1, title: 1 }, { unique: true });

/**
 * Indexes for better query performance 
 */
recipeSchema.index({ recipeId: 1 }); 
recipeSchema.index({ userId: 1 }); 
recipeSchema.index({ mealType: 1 }); 
recipeSchema.index({ cuisineType: 1 }); 


module.exports = mongoose.model('Recipe', recipeSchema);
