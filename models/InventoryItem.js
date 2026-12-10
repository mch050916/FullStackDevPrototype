const mongoose = require('mongoose');
const { toJSON } = require('./json');

const UNITS = ['pieces', 'kg', 'g', 'liters', 'ml', 'cups', 'tbsp', 'tsp', 'dozen'];
const CATEGORIES = ['Vegetables', 'Fruits', 'Meat', 'Dairy', 'Grains', 'Spices', 'Beverages', 'Frozen', 'Canned', 'Other'];
const LOCATIONS = ['Fridge', 'Freezer', 'Pantry', 'Counter', 'Cupboard'];

const inventorySchema = new mongoose.Schema(
  {
    owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    ingredientName: {
      type: String,
      required: [true, 'Ingredient name is required'],
      trim: true,
      minlength: 2,
      maxlength: 50,
      match: [/^[\p{L}\s\-]+$/u, 'Ingredient name can only contain letters, spaces and hyphens'],
    },
    quantity: { type: Number, required: true, min: [0.01, 'Quantity must be more than 0'], max: 9999 },
    unit: { type: String, required: true, enum: UNITS },
    category: { type: String, required: true, enum: CATEGORIES },
    location: { type: String, required: true, enum: LOCATIONS },
    cost: { type: Number, required: true, min: [0, 'Cost cannot be negative'], max: 999.99, set: (v) => (v == null || v === '' ? v : Math.round(v * 100) / 100) },
    purchaseDate: {
      type: Date,
      required: true,
      validate: { validator: (d) => d <= new Date(), message: 'Purchase date cannot be in the future' },
    },
    expirationDate: {
      type: Date,
      required: true,
      validate: {
        validator(d) {
          return !this.purchaseDate || d >= this.purchaseDate;
        },
        message: 'Use-by date cannot be before the purchase date',
      },
    },
  },
  { timestamps: true, toJSON: toJSON() },
);

module.exports = mongoose.model('InventoryItem', inventorySchema);
module.exports.FIELDS = ['ingredientName', 'quantity', 'unit', 'category', 'location', 'cost', 'purchaseDate', 'expirationDate'];
module.exports.OPTIONS = { units: UNITS, categories: CATEGORIES, locations: LOCATIONS };
