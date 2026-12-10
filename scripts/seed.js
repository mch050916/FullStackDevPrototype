// Creates (or resets) two demo accounts with sample recipes and pantry items.
//   npm run seed
const mongoose = require('mongoose');
const User = require('../models/User');
const Recipe = require('../models/Recipe');
const InventoryItem = require('../models/InventoryItem');
const { hashPassword } = require('../lib/auth');

const PASSWORD = 'Kitchen#2025';
const USERS = [
  { email: 'chef@cloudkitchen.test', fullname: 'Demo Chef', role: 'chef' },
  { email: 'admin@cloudkitchen.test', fullname: 'Demo Admin', role: 'admin' },
];

const RECIPES = [
  { title: 'Classic Spaghetti Carbonara', ingredients: ['400g spaghetti', '200g pancetta', '4 large eggs', '100g Pecorino Romano', 'Black pepper'], instructions: ['Boil salted water for pasta', 'Cook pancetta until crispy', 'Whisk eggs with cheese', 'Combine hot pasta with pancetta', 'Add egg mixture off heat'], mealType: 'Dinner', cuisineType: 'Italian', prepTime: 25, difficulty: 'Medium', servings: 4 },
  { title: 'Avocado Toast Supreme', ingredients: ['2 slices sourdough bread', '1 ripe avocado', '1 tomato', 'Feta cheese', 'Olive oil', 'Lemon juice'], instructions: ['Toast bread until golden', 'Mash avocado with lemon', 'Slice tomato', 'Spread avocado on toast', 'Top with tomato and feta'], mealType: 'Breakfast', cuisineType: 'Mediterranean', prepTime: 10, difficulty: 'Easy', servings: 2 },
  { title: 'Chicken Stir Fry', ingredients: ['2 chicken breasts', '1 broccoli head', '2 carrots', '3 tbsp soy sauce', '3 garlic cloves', '1 inch ginger'], instructions: ['Cut chicken into bite-sized pieces', 'Chop vegetables', 'Heat oil in wok', 'Stir-fry chicken until golden', 'Add vegetables', 'Add soy sauce and seasonings'], mealType: 'Dinner', cuisineType: 'Asian', prepTime: 20, difficulty: 'Easy', servings: 4 },
  { title: 'Greek Salad', ingredients: ['1 cucumber', '2 tomatoes', '1 red onion', '100g feta cheese', '1/2 cup olives', '2 tbsp olive oil', '1 tbsp lemon juice'], instructions: ['Chop cucumber, tomatoes, and onion', 'Combine in bowl', 'Add crumbled feta', 'Add olives', 'Drizzle with olive oil and lemon', 'Season with salt and pepper'], mealType: 'Lunch', cuisineType: 'Mediterranean', prepTime: 15, difficulty: 'Easy', servings: 4 },
  { title: 'Chocolate Chip Cookies', ingredients: ['2 cups flour', '1/2 tsp baking soda', '1/2 tsp salt', '3/4 cup butter', '1 cup brown sugar', '1/2 cup white sugar', '1 tsp vanilla', '1 egg', '1 egg yolk', '2 cups chocolate chips'], instructions: ['Preheat oven to 160°C', 'Sift flour, baking soda, and salt', 'Cream butter and sugars', 'Beat in vanilla and eggs', 'Mix in flour mixture', 'Stir in chocolate chips', 'Drop onto baking sheets', 'Bake for 15-17 minutes'], mealType: 'Snack', cuisineType: 'American', prepTime: 30, difficulty: 'Medium', servings: 20 },
];

// [name, quantity, unit, category, location, cost, bought N days ago, expires in N days]
const PANTRY = [
  ['Tomato', 8, 'pieces', 'Vegetables', 'Fridge', 6.4, 3, 4],
  ['Spaghetti', 2, 'kg', 'Grains', 'Pantry', 8.9, 10, 150],
  ['Chicken Breast', 4, 'pieces', 'Meat', 'Freezer', 12, 2, 60],
  ['Milk', 2, 'liters', 'Dairy', 'Fridge', 4.8, 6, -1],
  ['Eggs', 12, 'pieces', 'Dairy', 'Fridge', 4.5, 4, 10],
  ['Feta', 200, 'g', 'Dairy', 'Fridge', 6.8, 3, 6],
  ['Olive Oil', 1, 'liters', 'Other', 'Pantry', 15, 30, 300],
  ['Garlic', 3, 'pieces', 'Vegetables', 'Pantry', 2.1, 5, 25],
  ['Sourdough Bread', 1, 'pieces', 'Grains', 'Counter', 5, 1, 3],
  ['Avocado', 2, 'pieces', 'Fruits', 'Counter', 4, 2, 2],
];

const daysFromNow = (n) => new Date(Date.now() + n * 24 * 60 * 60 * 1000);

async function seed() {
  await mongoose.connect(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/cloudkitchen-pro');
  await Promise.all([User.init(), Recipe.init()]); // build unique indexes before inserting

  for (const u of USERS) {
    // Upsert keeps the same _id, so a browser still signed in as the demo user keeps working after a re-seed.
    const user = await User.findOneAndUpdate(
      { email: u.email },
      { ...u, passwordHash: await hashPassword(PASSWORD) },
      { upsert: true, new: true, runValidators: true },
    );
    await Promise.all([Recipe.deleteMany({ owner: user._id }), InventoryItem.deleteMany({ owner: user._id })]);

    await Recipe.create(RECIPES.map((r) => ({ ...r, chef: u.fullname, owner: user._id })));
    await InventoryItem.create(
      PANTRY.map(([ingredientName, quantity, unit, category, location, cost, bought, expires]) => ({
        ingredientName, quantity, unit, category, location, cost,
        purchaseDate: daysFromNow(-bought),
        expirationDate: daysFromNow(expires),
        owner: user._id,
      })),
    );
    console.log(`Seeded ${u.email} (${u.role})`);
  }
  console.log(`Password for both accounts: ${PASSWORD}`);
}

seed()
  .catch((err) => {
    console.error(err);
    process.exitCode = 1;
  })
  .finally(() => mongoose.disconnect());
