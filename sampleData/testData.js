/**
 * This is the sample data 
 */

const Recipe = require('../DataModels/recipe');
const InventoryItems = require('../DataModels/InventoryItems');
const STUDENT_NAME = 'Cheuk Hin Chester Man'; 
const STUDENT_ID = '33413126'; 
const USER_ID = `${STUDENT_NAME}-${STUDENT_ID}`; // user id is combination of student name and id

// Sample Recipes
const sampleRecipes = [
    {
        "recipeId": "R-00001",
        "title": "Classic Spaghetti Carbonara",
        "chef": USER_ID,
        "ingredients": ["400g spaghetti", "200g pancetta", "4 large eggs", "100g Pecorino Romano", "Black pepper"],
        "instructions": ["Boil salted water for pasta", "Cook pancetta until crispy", "Whisk eggs with cheese", "Combine hot pasta with pancetta", "Add egg mixture off heat"],
        "mealType": "Dinner",
        "cuisineType": "Italian",
        "prepTime": 25,
        "difficulty": "Medium",
        "servings": 4,
        "createdDate": "2025-07-20"
    },
    {
        "recipeId": "R-00002",
        "title": "Avocado Toast Supreme",
        "chef": USER_ID,
        "ingredients": ["2 slices sourdough bread", "1 ripe avocado", "1 tomato", "Feta cheese", "Olive oil", "Lemon juice"],
        "instructions": ["Toast bread until golden", "Mash avocado with lemon", "Slice tomato", "Spread avocado on toast", "Top with tomato and feta"],
        "mealType": "Breakfast",
        "cuisineType": "Mediterranean",
        "prepTime": 10,
        "difficulty": "Easy",
        "servings": 2,
        "createdDate": "2025-07-21"
    },
    {
        "recipeId": "R-00003",
        "title": "Chicken Stir Fry",
        "chef": USER_ID,
        "ingredients": ["2 chicken breasts", "1 broccoli head", "2 carrots", "3 tbsp soy sauce", "3 garlic cloves", "1 inch ginger"],
        "instructions": ["Cut chicken into bite-sized pieces", "Chop vegetables", "Heat oil in wok", "Stir-fry chicken until golden", "Add vegetables", "Add soy sauce and seasonings"],
        "mealType": "Dinner",
        "cuisineType": "Asian",
        "prepTime": 20,
        "difficulty": "Easy",
        "servings": 4,
        "createdDate": "2025-07-22"
    },
    {
        "recipeId": "R-00004",
        "title": "Greek Salad",
        "chef": USER_ID,
        "ingredients": ["1 cucumber", "2 tomatoes", "1 red onion", "100g feta cheese", "1/2 cup olives", "2 tbsp olive oil", "1 tbsp lemon juice"],
        "instructions": ["Chop cucumber, tomatoes, and onion", "Combine in bowl", "Add crumbled feta", "Add olives", "Drizzle with olive oil and lemon", "Season with salt and pepper"],
        "mealType": "Lunch",
        "cuisineType": "Mediterranean",
        "prepTime": 15,
        "difficulty": "Easy",
        "servings": 4,
        "createdDate": "2025-07-23"
    },
    {
        "recipeId": "R-00005",
        "title": "Chocolate Chip Cookies",
        "chef": USER_ID,
        "ingredients": ["2 cups flour", "1/2 tsp baking soda", "1/2 tsp salt", "3/4 cup butter", "1 cup brown sugar", "1/2 cup white sugar", "1 tsp vanilla", "1 egg", "1 egg yolk", "2 cups chocolate chips"],
        "instructions": ["Preheat oven to 325°F", "Sift flour, baking soda, and salt", "Cream butter and sugars", "Beat in vanilla and eggs", "Mix in flour mixture", "Stir in chocolate chips", "Drop onto baking sheets", "Bake for 15-17 minutes"],
        "mealType": "Snack",
        "cuisineType": "American",
        "prepTime": 30,
        "difficulty": "Medium",
        "servings": 24,
        "createdDate": "2025-07-24"
    }
];
    
// Sample Inventory Items
const sampleInventory = [
    {
        "inventoryId": "I-00001",
        "userId": USER_ID,
        "ingredientName": "Fresh Tomatoes",
        "quantity": 8,
        "unit": "pieces",
        "category": "Vegetables",
        "purchaseDate": "2025-07-18",
        "expirationDate": "2025-07-25",
        "location": "Fridge",
        "cost": 6.40,
        "createdDate": "2025-07-18"
    },
    {
        "inventoryId": "I-00002",
        "userId": USER_ID,
        "ingredientName": "Spaghetti Pasta",
        "quantity": 2,
        "unit": "kg",
        "category": "Grains",
        "purchaseDate": "2025-07-15",
        "expirationDate": "2025-12-15",
        "location": "Pantry",
        "cost": 8.90,
        "createdDate": "2025-07-22"
    },
    {
        "inventoryId": "I-00003",
        "userId": USER_ID,
        "ingredientName": "Chicken Breast",
        "quantity": 4,
        "unit": "pieces",
        "category": "Meat",
        "purchaseDate": "2025-07-20",
        "expirationDate": "2025-07-27",
        "location": "Freezer",
        "cost": 12.00,
        "createdDate": "2025-07-20"
    },
    {
        "inventoryId": "I-00004",
        "userId": USER_ID,
        "ingredientName": "Milk",
        "quantity": 2,
        "unit": "liters",
        "category": "Dairy",
        "purchaseDate": "2025-07-21",
        "expirationDate": "2025-07-28",
        "location": "Fridge",
        "cost": 4.80,
        "createdDate": "2025-07-21"
    },
    {
        "inventoryId": "I-00005",
        "userId": USER_ID,
        "ingredientName": "Eggs",
        "quantity": 12,
        "unit": "pieces",
        "category": "Dairy",
        "purchaseDate": "2025-07-19",
        "expirationDate": "2025-08-02",
        "location": "Fridge",
        "cost": 4.50,
        "createdDate": "2025-07-19"
    },
    {
        "inventoryId": "I-00006",
        "userId": USER_ID,
        "ingredientName": "Feta Cheese",
        "quantity": 200,
        "unit": "grams",
        "category": "Dairy",
        "purchaseDate": "2025-07-20",
        "expirationDate": "2025-08-03",
        "location": "Fridge",
        "cost": 6.80,
        "createdDate": "2025-07-20"
    },
    {
        "inventoryId": "I-00007",
        "userId": USER_ID,
        "ingredientName": "Olive Oil",
        "quantity": 1,
        "unit": "liters",
        "category": "Other",
        "purchaseDate": "2025-07-10",
        "expirationDate": "2025-12-31",
        "location": "Pantry",
        "cost": 15.00,
        "createdDate": "2025-07-10"
    },
    {
        "inventoryId": "I-00008",
        "userId": USER_ID,
        "ingredientName": "Garlic",
        "quantity": 3,
        "unit": "heads",
        "category": "Vegetables",
        "purchaseDate": "2025-07-17",
        "expirationDate": "2025-08-15",
        "location": "Pantry",
        "cost": 2.10,
        "createdDate": "2025-07-17"
    },
    {
        "inventoryId": "I-00009",
        "userId": USER_ID,
        "ingredientName": "Sourdough Bread",
        "quantity": 2,
        "unit": "loaves",
        "category": "Grains",
        "purchaseDate": "2025-07-22",
        "expirationDate": "2025-07-29",
        "location": "Pantry",
        "cost": 5.00,
        "createdDate": "2025-07-22"
    },
    {
        "inventoryId": "I-00010",
        "userId": USER_ID,
        "ingredientName": "Avocado",
        "quantity": 4,
        "unit": "pieces",
        "category": "Fruits",
        "purchaseDate": "2025-07-23",
        "expirationDate": "2025-07-30",
        "location": "Fridge",
        "cost": 8.00,
        "createdDate": "2025-07-23"
    }
];

// Data storage 
let recipes = [...sampleRecipes];
let inventory = [...sampleInventory];

// Helper functions for data management
const getRecipes = () => recipes;
const getInventory = () => inventory;

const addRecipe = (recipe) => {
    // If recipe is not a Recipe class instance, create one
    if (!(recipe instanceof Recipe)) {
        recipe = new Recipe(
            recipe.title,
            recipe.chef,
            recipe.ingredients,
            recipe.instructions,
            recipe.mealType,
            recipe.cuisineType,
            recipe.prepTime,
            recipe.difficulty,
            recipe.servings
        );
    }
    
    // Generate recipe ID if not provided
    if (!recipe.recipeId || recipe.recipeId === 'R-00000') {
        const nextId = recipes.length + 1;
        recipe.recipeId = `R-${nextId.toString().padStart(5, '0')}`;
    }
    
    // Add created date if not provided
    if (!recipe.createdDate) {
        recipe.createdDate = new Date().toISOString().split('T')[0];
    }
    
    recipes.push(recipe);
    return recipe;
};

const addInventoryItem = (item) => {
    // If item is not a InventoryItems class instance, create one
    if (!(item instanceof InventoryItems)) {
        item = new InventoryItems(
            item.userId,
            item.ingredientName,
            item.quantity,
            item.unit,
            item.category,
            item.purchaseDate,
            item.expirationDate,
            item.location,
            item.cost
        );
    }
    
    // Generate inventory ID if not provided
    if (!item.inventoryId || item.inventoryId === 'I-00000') {
        const nextId = inventory.length + 1;
        item.inventoryId = `I-${nextId.toString().padStart(5, '0')}`;
    }
    
    // Add created date if not provided
    if (!item.createdDate) {
        item.createdDate = new Date().toISOString().split('T')[0];
    }
    
    inventory.push(item);
    return item;
};

const findRecipeById = (recipeId) => {
    return recipes.find(recipe => recipe.recipeId === recipeId);
};

const findInventoryById = (inventoryId) => {
    return inventory.find(item => item.inventoryId === inventoryId);
};

const updateRecipe = (recipeId, updates) => {
    const recipe = findRecipeById(recipeId);
    if (recipe) {
        Object.assign(recipe, updates);
        return recipe;
    }
    return null;
};

const updateInventoryItem = (inventoryId, updates) => {
    const item = findInventoryById(inventoryId);
    if (item) {
        Object.assign(item, updates);
        return item;
    }
    return null;
};

const deleteRecipe = (recipeId) => {
    const index = recipes.findIndex(recipe => recipe.recipeId === recipeId);
    if (index !== -1) {
        const deletedRecipe = recipes.splice(index, 1)[0];
        return deletedRecipe;
    }
    return null;
};

const deleteInventoryItem = (inventoryId) => {
    const index = inventory.findIndex(item => item.inventoryId === inventoryId);
    if (index !== -1) {
        const deletedItem = inventory.splice(index, 1)[0];
        return deletedItem;
    }
    return null;
};

// Export all functions and data
module.exports = {
    STUDENT_NAME,
    STUDENT_ID,
    USER_ID,
    sampleRecipes,
    sampleInventory,
    getRecipes,
    getInventory,
    addRecipe,
    addInventoryItem,
    findRecipeById,
    findInventoryById,
    updateRecipe,
    updateInventoryItem,
    deleteRecipe,
    deleteInventoryItem
};
  