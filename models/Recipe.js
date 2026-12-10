const mongoose = require('mongoose');
const { toJSON } = require('./json');

const MEAL_TYPES = ['Breakfast', 'Lunch', 'Dinner', 'Snack'];
const CUISINES = ['Italian', 'Asian', 'Mexican', 'American', 'French', 'Indian', 'Mediterranean', 'Other'];
const DIFFICULTIES = ['Easy', 'Medium', 'Hard'];

const nonEmptyList = (max, label) => ({
  type: [{ type: String, trim: true, maxlength: [500, 'Keep each line under 500 characters'] }],
  validate: {
    validator: (list) => list.length >= 1 && list.length <= max && list.every(Boolean),
    message: `Add between 1 and ${max} ${label}, none of them blank`,
  },
});

const recipeSchema = new mongoose.Schema(
  {
    owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    title: { type: String, required: [true, 'Title is required'], trim: true, minlength: 3, maxlength: 100 },
    chef: { type: String, required: [true, 'Chef is required'], trim: true, minlength: 2, maxlength: 50 },
    ingredients: nonEmptyList(20, 'ingredients'),
    instructions: nonEmptyList(15, 'steps'),
    mealType: { type: String, required: true, enum: MEAL_TYPES },
    cuisineType: { type: String, required: true, enum: CUISINES },
    prepTime: { type: Number, required: true, min: [1, 'Prep time must be at least 1 minute'], max: 480 },
    difficulty: { type: String, required: true, enum: DIFFICULTIES },
    servings: { type: Number, required: true, min: 1, max: 20 },
  },
  { timestamps: true, toJSON: toJSON() },
);

recipeSchema.index({ owner: 1, title: 1 }, { unique: true });

module.exports = mongoose.model('Recipe', recipeSchema);
module.exports.FIELDS = ['title', 'chef', 'ingredients', 'instructions', 'mealType', 'cuisineType', 'prepTime', 'difficulty', 'servings'];
module.exports.OPTIONS = { mealTypes: MEAL_TYPES, cuisines: CUISINES, difficulties: DIFFICULTIES };
