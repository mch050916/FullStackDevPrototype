/**
 * Recipe Schema
 */

const mongoose = require('mongoose');

const recipeSchema = new mongoose.Schema({
    recipeId: {
        type: String,
        required: true,
        unique: true,
        match: /^R-\d{5}$/,
        default: function() {
            // Generate recipeId in format R-XXXXX
            const count = Math.floor(Math.random() * 99999) + 1;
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
        trim: true,
        minlength: 3,
        maxlength: 100
    },
    chef: {
        type: String,
        required: true,
        trim: true,
        minlength: 2,
        maxlength: 50,
        match: [/^[a-zA-Z\s\-']+$/, 'Chef name can only contain letters, spaces, hyphens, and apostrophes']
    },
    ingredients: {
        type: [String],
        required: true,
        validate: {
            validator: function(ingredients) {
                return ingredients.length >= 1 && ingredients.length <= 20;
            },
            message: 'Must have between 1 and 20 ingredients'
        }
    },
    instructions: {
        type: [String],
        required: true,
        validate: {
            validator: function(instructions) {
                return instructions.length >= 1 && instructions.length <= 15;
            },
            message: 'Must have between 1 and 15 instruction steps'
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

// Add compound index for userId and title to ensure unique titles per user
recipeSchema.index({ userId: 1, title: 1 }, { unique: true });

// Method to get recipe summary
recipeSchema.methods.getSummary = function() {
    return {
        recipeId: this.recipeId,
        userId: this.userId,
        title: this.title,
        chef: this.chef,
        mealType: this.mealType,
        cuisineType: this.cuisineType,
        prepTime: this.prepTime,
        difficulty: this.difficulty,
        servings: this.servings,
        ingredientCount: this.ingredients.length,
        instructionCount: this.instructions.length,
        createdDate: this.createdDate
    };
};

const Recipe = mongoose.model('Recipe', recipeSchema);

module.exports = Recipe;