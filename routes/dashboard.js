const express = require('express');
const mongoose = require('mongoose');
const User = require('../models/User');
const Recipe = require('../models/Recipe');
const InventoryItem = require('../models/InventoryItem');

const router = express.Router();

const DAY = 24 * 60 * 60 * 1000;
const EXPIRY_WINDOW_DAYS = 7;
const LOW_STOCK = 2;

// How much of each recipe the user's pantry already covers.
// ponytail: substring match on names ("400g spaghetti" ~ "Spaghetti"); swap for structured ingredients if it misfires.
function suggestRecipes(recipes, inventory, limit = 5) {
  const stock = inventory.map((item) => item.ingredientName.toLowerCase());
  return recipes
    .map((recipe) => {
      const have = recipe.ingredients.filter((ing) => {
        const name = ing.toLowerCase();
        return stock.some((s) => name.includes(s) || s.includes(name));
      });
      return {
        id: String(recipe._id),
        title: recipe.title,
        have: have.length,
        total: recipe.ingredients.length,
        missing: recipe.ingredients.filter((ing) => !have.includes(ing)),
        score: Math.round((have.length / recipe.ingredients.length) * 100),
      };
    })
    .filter((s) => s.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit);
}

const countBy = (Model, field) =>
  Model.aggregate([{ $group: { _id: `$${field}`, count: { $sum: 1 } } }, { $sort: { count: -1 } }]).then((rows) =>
    rows.map((r) => ({ label: r._id, count: r.count })),
  );

router.get('/', async (req, res) => {
  const owner = new mongoose.Types.ObjectId(req.user.id);
  const [recipes, inventory] = await Promise.all([
    Recipe.find({ owner }).sort({ createdAt: -1 }),
    InventoryItem.find({ owner }).sort({ expirationDate: 1 }),
  ]);

  const now = Date.now();
  const soon = now + EXPIRY_WINDOW_DAYS * DAY;
  const body = {
    counts: {
      recipes: recipes.length,
      inventory: inventory.length,
      expired: inventory.filter((i) => i.expirationDate < now).length,
      lowStock: inventory.filter((i) => i.quantity <= LOW_STOCK).length,
    },
    inventoryValue: Math.round(inventory.reduce((sum, i) => sum + i.cost, 0) * 100) / 100, // cost = price paid for the item
    expiringSoon: inventory.filter((i) => i.expirationDate >= now && i.expirationDate <= soon).slice(0, 6),
    byLocation: Object.entries(Object.groupBy(inventory, (i) => i.location))
      .map(([location, items]) => ({ location, items: items.map((i) => i.ingredientName) }))
      .sort((a, b) => b.items.length - a.items.length),
    suggestions: suggestRecipes(recipes, inventory),
  };

  if (req.user.role === 'admin') {
    const [users, allRecipes, allInventory, usersByRole, recipesByMealType, inventoryByCategory] = await Promise.all([
      User.countDocuments(),
      Recipe.countDocuments(),
      InventoryItem.countDocuments(),
      countBy(User, 'role'),
      countBy(Recipe, 'mealType'),
      countBy(InventoryItem, 'category'),
    ]);
    body.admin = { users, recipes: allRecipes, inventory: allInventory, usersByRole, recipesByMealType, inventoryByCategory };
  }

  res.json(body);
});

module.exports = router;
module.exports.suggestRecipes = suggestRecipes;
