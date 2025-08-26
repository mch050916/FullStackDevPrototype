/**
 * The server file for the web page. 
 * Use express.js for middleware 
 * Use path module for pathing 
 */

const express = require('express');
const path = require('path');
const { 
    getRecipes, 
    getInventory, 
    addRecipe, 
    addInventoryItem,
    findRecipeById,
    findInventoryById,
    updateRecipe,
    updateInventoryItem,
    deleteRecipe,
    deleteInventoryItem,
    STUDENT_NAME,
    STUDENT_ID,
    USER_ID
} = require('./sampleData/testData');

const app = express();
const PORT = 3000;

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static('views'));
app.use('/node_modules', express.static(path.join(__dirname, 'node_modules')));

// Set EJS as view engine
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// Check if Recipe is valid. 
const validateRecipeData = (recipeData) => {
    const errors = [];
    
    // Check if title is empty
    if (!recipeData.title || recipeData.title.trim() === '') {
        errors.push('Recipe title is required');
    }
    
    // Check if chef is empty
    if (!recipeData.chef || recipeData.chef.trim() === '') {
        errors.push('Chef name is required');
    }
    
    // Check if ingredients array exists and has items
    if (!recipeData.ingredients || recipeData.ingredients.length === 0) {
        errors.push('At least one ingredient is required');
    }
    
    // Check if instructions array exists and has items
    if (!recipeData.instructions || recipeData.instructions.length === 0) {
        errors.push('At least one instruction is required');
    }
    
    // Check meal type
    const validMealTypes = ['Dinner', 'Breakfast', 'Lunch', 'Snack'];
    if (!validMealTypes.includes(recipeData.mealType)) {
        errors.push('Meal type must be Dinner, Breakfast, Lunch, or Snack');
    }
    
    // Check cuisine type
    if (!recipeData.cuisineType || recipeData.cuisineType.trim() === '') {
        errors.push('Cuisine type is required');
    }
    
    // Check prep time
    if (!recipeData.prepTime || recipeData.prepTime <= 0) {
        errors.push('Prep time must be greater than 0');
    }
    
    // Check difficulty
    const validDifficulties = ['Easy', 'Medium', 'Hard'];
    if (!validDifficulties.includes(recipeData.difficulty)) {
        errors.push('Difficulty must be Easy, Medium, or Hard');
    }
    
    // Check servings
    if (!recipeData.servings || recipeData.servings <= 0) {
        errors.push('Servings must be greater than 0');
    }
    
    return errors;
};

// Check if inventory item is valid 
const validateInventoryData = (inventoryData) => {
    const errors = [];
    
    // Check user ID
    if (!inventoryData.userId || inventoryData.userId.trim() === '') {
        errors.push('User ID is required');
    } else if (!inventoryData.userId.includes('-')) {
        errors.push('User ID must be in format: Name-ID');
    }
    
    // Check ingredient name
    if (!inventoryData.ingredientName || inventoryData.ingredientName.trim() === '') {
        errors.push('Ingredient name is required');
    }
    
    // Check quantity
    if (!inventoryData.quantity || inventoryData.quantity <= 0) {
        errors.push('Quantity must be greater than 0');
    }
    
    // Check unit
    if (!inventoryData.unit || inventoryData.unit.trim() === '') {
        errors.push('Unit is required');
    }
    
    // Check category
    const validCategories = ['Vegetables', 'Meat', 'Dairy', 'Grains', 'Fruits', 'Spices', 'Beverages', 'Frozen', 'Canned', 'Other'];
    if (!validCategories.includes(inventoryData.category)) {
        errors.push('Category must be from the list: Vegetables, Meat, Dairy, Grains, Fruits, Spices, Beverages, Frozen, Canned, Other');
    }
    
    // Check purchase date format
    if (!inventoryData.purchaseDate || !inventoryData.purchaseDate.includes('-')) {
        errors.push('Purchase date must be in YYYY-MM-DD format');
    }
    
    // Check expiration date format
    if (!inventoryData.expirationDate || !inventoryData.expirationDate.includes('-')) {
        errors.push('Expiration date must be in YYYY-MM-DD format');
    }
    
    // Check if expiration is after purchase
    if (inventoryData.purchaseDate && inventoryData.expirationDate) {
        const purchaseDate = new Date(inventoryData.purchaseDate);
        const expirationDate = new Date(inventoryData.expirationDate);
        if (expirationDate <= purchaseDate) {
            errors.push('Expiration date must be after purchase date');
        }
    }
    
    // Check location
    const validLocations = ['Fridge', 'Pantry', 'Freezer', 'Counter', 'Cabinet', 'Other'];
    if (!validLocations.includes(inventoryData.location)) {
        errors.push('Location must be from the list: Fridge, Pantry, Freezer, Counter, Cabinet, Other');
    }
    
    // Check cost
    if (inventoryData.cost < 0) {
        errors.push('Cost cannot be negative');
    }
    
    return errors;
};

// Error logging function
const logError = (operation, error, req) => {
    console.error(`Error in ${operation}: ${error.message}`);
    console.error(`URL: ${req.url}, Method: ${req.method}`);
};

// Routing for Task 4 
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'views', 'index.html'));
});

// Recipe creation form for Task 5
app.get('/add-recipe-33413126', (req, res) => {
    res.sendFile(path.join(__dirname, 'views', 'add-recipe.html'));
});

// Recipe listing page for Task 6
app.get('/recipes-33413126', (req, res) => {
    try {
        const recipes = getRecipes();
        res.render('recipeDisplay', { recipes: recipes });
    } catch (error) {
        logError('get-recipes-page', error, req);
        res.redirect('/error-' + STUDENT_ID);
    }
});

// Recipe deletion form page for Task 7
app.get('/delete-recipe-33413126', (req, res) => {
    res.render('delete-recipe');
});

// Inventory addition form page for Task 8
app.get('/add-inventory-33413126', (req, res) => {
    res.render('add-inventory');
});

// Inventory display page for Task 8
app.get('/inventory-33413126', (req, res) => {
    try {
        const inventory = getInventory();
        res.render('inventoryDisplay', { inventory: inventory });
    } catch (error) {
        logError('get-inventory-page', error, req);
        res.redirect('/error-' + STUDENT_ID);
    }
});

// Inventory deletion form page (Task 10)
app.get('/delete-inventory-33413126', (req, res) => {
    res.render('delete-inventory');
});

// Error pages
app.get('/error-33413126', (req, res) => {
    res.status(400).sendFile(path.join(__dirname, 'views', 'error.html'));
});

app.get('/404-33413126', (req, res) => {
    res.status(404).sendFile(path.join(__dirname, 'views', '404Errors.html'));
});

// API Routes with error handlin

// get all the recipes according to student id 
app.get('/api/recipes-' + STUDENT_ID, (req, res) => { 
    try {
        const recipes = getRecipes();
        res.json(recipes);
    } catch (error) {
        logError('get-recipes', error, req);
        res.redirect('/error-' + STUDENT_ID);
    }
});

// create a new recipe 
app.post('/api/add-recipe-' + STUDENT_ID, (req, res) => {
    try {
        const recipeData = req.body;
        
        // Comprehensive validation
        const validationErrors = validateRecipeData(recipeData);
        if (validationErrors.length > 0) {
            logError('add-recipe-validation', new Error(validationErrors.join(', ')), req);
            return res.redirect('/error-' + STUDENT_ID);
        }
        
        const newRecipe = addRecipe(recipeData);
        res.redirect('/recipes-33413126');
    } catch (error) {
        logError('add-recipe', error, req);
        res.redirect('/error-' + STUDENT_ID);
    }
});


app.get('/api/recipe-' + STUDENT_ID + '/:recipeId', (req, res) => {
    try {
        const recipeId = req.params.recipeId;
        const recipe = findRecipeById(recipeId);
        
        if (!recipe) {
            return res.redirect('/404-' + STUDENT_ID);
        }
        
        res.json(recipe);
    } catch (error) {
        logError('get-recipe-by-id', error, req);
        res.redirect('/error-' + STUDENT_ID);
    }
});

// get all the inventory item
app.get('/api/inventory-' + STUDENT_ID, (req, res) => {
    try {
        const inventory = getInventory();
        res.json(inventory);
    } catch (error) {
        logError('get-inventory', error, req);
        res.redirect('/error-' + STUDENT_ID);
    }
});

// add a new inventory item 
app.post('/api/add-inventory-' + STUDENT_ID, (req, res) => {
    try {
        const inventoryData = req.body;
        
        // Comprehensive validation
        const validationErrors = validateInventoryData(inventoryData);
        if (validationErrors.length > 0) {
            logError('add-inventory-validation', new Error(validationErrors.join(', ')), req);
            return res.redirect('/error-' + STUDENT_ID);
        }
        
        const newInventory = addInventoryItem(inventoryData);
        res.redirect('/inventory-33413126');
    } catch (error) {
        logError('add-inventory', error, req);
        res.redirect('/error-' + STUDENT_ID);
    }
});

// get a inventory item by its id 
app.get('/api/inventory-' + STUDENT_ID + '/:inventoryId', (req, res) => {
    try {
        const inventoryId = req.params.inventoryId;
        const inventory = findInventoryById(inventoryId);
        
        if (!inventory) {
            return res.redirect('/404-' + STUDENT_ID);
        }
        
        res.json(inventory);
    } catch (error) {
        logError('get-inventory-by-id', error, req);
        res.redirect('/error-' + STUDENT_ID);
    }
});

// Delete recipe endpoint 
app.post('/api/delete-recipe-' + STUDENT_ID, (req, res) => {
    try {
        const { recipeId } = req.body;
        
        // Validate recipe ID format
        if (!recipeId) {
            logError('delete-recipe-validation', new Error('Recipe ID is required'), req);
            return res.redirect('/error-' + STUDENT_ID);
        }
        
        // Check if recipe ID matches the expected format
        const pattern = /^R-\d{5}$/;
        if (!pattern.test(recipeId)) {
            logError('delete-recipe-format', new Error(`Invalid recipe ID format: ${recipeId}`), req);
            return res.redirect('/error-' + STUDENT_ID);
        }
        
        // Check if recipe exists before deletion
        const existingRecipe = findRecipeById(recipeId);
        if (!existingRecipe) {
            logError('delete-recipe-not-found', new Error(`Recipe with ID ${recipeId} not found`), req);
            return res.redirect('/404-' + STUDENT_ID);
        }
        
        // Delete the recipe
        const deletedRecipe = deleteRecipe(recipeId);
        
        if (!deletedRecipe) {
            logError('delete-recipe-failed', new Error(`Failed to delete recipe with ID ${recipeId}`), req);
            return res.redirect('/error-' + STUDENT_ID);
        }
        
        // Log successful deletion
        console.log(`Recipe deleted successfully: ${deletedRecipe.title} (${deletedRecipe.recipeId})`);
        
        // Redirect to recipe list with success feedback
        res.redirect('/recipes-33413126');
    } catch (error) {
        logError('delete-recipe', error, req);
        res.redirect('/error-' + STUDENT_ID);
    }
});

// Delete inventory item endpoint (Task 10)
app.post('/api/delete-inventory-' + STUDENT_ID, (req, res) => {
    try {
        const { inventoryId } = req.body;
        
        // Validate inventory ID format
        if (!inventoryId) {
            logError('delete-inventory-validation', new Error('Inventory ID is required'), req);
            return res.redirect('/error-' + STUDENT_ID);
        }
        
        // Check if inventory ID matches the expected format
        const pattern = /^I-\d{5}$/;
        if (!pattern.test(inventoryId)) {
            logError('delete-inventory-format', new Error(`Invalid inventory ID format: ${inventoryId}`), req);
            return res.redirect('/error-' + STUDENT_ID);
        }
        
        // Check if inventory item exists before deletion
        const existingInventory = findInventoryById(inventoryId);
        if (!existingInventory) {
            logError('delete-inventory-not-found', new Error(`Inventory item with ID ${inventoryId} not found`), req);
            return res.redirect('/404-' + STUDENT_ID);
        }
        
        // Delete the inventory item
        const deletedInventory = deleteInventoryItem(inventoryId);
        
        if (!deletedInventory) {
            logError('delete-inventory-failed', new Error(`Failed to delete inventory item with ID ${inventoryId}`), req);
            return res.redirect('/error-' + STUDENT_ID);
        }
        
        // Log successful deletion
        console.log(`Inventory item deleted successfully: ${deletedInventory.ingredientName} (${deletedInventory.inventoryId})`);
        
        // Redirect to inventory list with success feedback
        res.redirect('/inventory-33413126');
    } catch (error) {
        logError('delete-inventory', error, req);
        res.redirect('/error-' + STUDENT_ID);
    }
});

// Error handling middleware
app.use((error, req, res, next) => {
    logError('server-error', error, req);
    res.redirect('/error-' + STUDENT_ID);
});

// 404 handler for all undefined routes (simplified)
app.get('*', (req, res) => {
    logError('404-not-found', new Error(`Route not found: ${req.method} ${req.url}`), req);
    res.redirect('/404-' + STUDENT_ID);
});

app.listen(PORT, () => {
    console.log(`Recipe Hub server running on http://localhost:${PORT}`);
    console.log(`Student ID: ${STUDENT_ID}`);
});
