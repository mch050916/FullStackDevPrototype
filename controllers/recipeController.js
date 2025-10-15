/**
 * Recipe Controller
 * Handles recipe CRUD operations
 */

const path = require('path');
const Recipe = require('../DataModels/recipe');
const InventoryItems = require('../DataModels/InventoryItems');

// Validation function for recipe data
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

// Get all recipes for a user
const getRecipes = async (req, res) => {
    try {
        const recipes = await Recipe.find({ userId: req.userId });
        res.json(recipes);
    } catch (error) {
        console.error('Error getting recipes:', error);
        res.status(500).json({ 
            success: false, 
            message: 'Error getting recipes' 
        });
    }
};

// Get recipe by ID
const getRecipeById = async (req, res) => {
    try {
        const recipeId = req.params.recipeId;
        const recipe = await Recipe.findOne({ recipeId: recipeId, userId: req.userId });
        
        if (!recipe) {
            return res.status(404).json({ 
                success: false, 
                message: 'Recipe not found' 
            });
        }
        
        res.json(recipe);
    } catch (error) {
        console.error('Error getting recipe by ID:', error);
        res.status(500).json({ 
            success: false, 
            message: 'Error getting recipe' 
        });
    }
};

// Create new recipe
const createRecipe = async (req, res) => {
    try {
        const recipeData = req.body;
        
        // Add userId to recipe data
        recipeData.userId = req.userId;
        
        // Check for duplicate recipe title per user
        const existingRecipe = await Recipe.findOne({ 
            userId: req.userId, 
            title: recipeData.title 
        });
        
        if (existingRecipe) {
            // Check if this is an API call
            if (req.path.startsWith('/api/')) {
                return res.status(400).json({
                    success: false,
                    message: 'A recipe with this title already exists. Please choose a different title.'
                });
            }
            return res.render('add-recipe', {
                error: 'A recipe with this title already exists. Please choose a different title.',
                success: null,
                formData: recipeData
            });
        }
        
        // Server-side validation
        const validationErrors = validateRecipeData(recipeData);
        if (validationErrors.length > 0) {
            // Check if this is an API call
            if (req.path.startsWith('/api/')) {
                return res.status(400).json({
                    success: false,
                    message: validationErrors.join(', ')
                });
            }
            return res.render('add-recipe', {
                error: validationErrors.join(', '),
                success: null,
                formData: recipeData
            });
        }
        
        // Generate sequential recipe ID by finding the highest existing ID
        const lastRecipe = await Recipe.findOne({}, {}, { sort: { 'recipeId': -1 } });
        let nextId = 1;
        if (lastRecipe && lastRecipe.recipeId) {
            const lastIdNumber = parseInt(lastRecipe.recipeId.replace('R-', ''));
            nextId = lastIdNumber + 1;
        }
        recipeData.recipeId = `R-${nextId.toString().padStart(5, '0')}`;
        
        // Create and save recipe using Mongoose
        const newRecipe = new Recipe(recipeData);
        await newRecipe.save();
        
        // Check if this is an API call
        if (req.path.startsWith('/api/')) {
            return res.status(201).json({
                success: true,
                message: 'Recipe created successfully!',
                recipe: newRecipe
            });
        }
        
        res.redirect('/recipes-33413126');
        
    } catch (error) {
        console.error('Error creating recipe:', error);
        
        // Handle Mongoose validation errors
        if (error.name === 'ValidationError') {
            const mongooseErrors = Object.values(error.errors).map(err => err.message);
            // Check if this is an API call
            if (req.path.startsWith('/api/')) {
                return res.status(400).json({
                    success: false,
                    message: mongooseErrors.join(', ')
                });
            }
            return res.render('add-recipe', {
                error: mongooseErrors.join(', '),
                success: null,
                formData: req.body
            });
        }
        
        // Handle duplicate key errors
        if (error.code === 11000) {
            // Check if this is an API call
            if (req.path.startsWith('/api/')) {
                return res.status(400).json({
                    success: false,
                    message: 'A recipe with this title already exists. Please choose a different title.'
                });
            }
            return res.render('add-recipe', {
                error: 'A recipe with this title already exists. Please choose a different title.',
                success: null,
                formData: req.body
            });
        }
        
        // Check if this is an API call
        if (req.path.startsWith('/api/')) {
            return res.status(500).json({
                success: false,
                message: 'An error occurred while creating the recipe. Please try again.'
            });
        }
        
        res.render('add-recipe', {
            error: 'An error occurred while creating the recipe. Please try again.',
            success: null,
            formData: req.body
        });
    }
};

// Update recipe
const updateRecipe = async (req, res) => {
    try {
        const { recipeId } = req.params;
        const updateData = req.body;

        // Validate recipe ID format
        const pattern = /^R-\d{5}$/;
        if (!pattern.test(recipeId)) {
            if (req.path.startsWith('/api/')) {
                return res.status(400).json({
                    success: false,
                    message: 'Invalid recipe ID format'
                });
            }
            return res.redirect('/error-33413126');
        }

        // Check if recipe exists and belongs to user
        const existingRecipe = await Recipe.findOne({ recipeId: recipeId, userId: req.userId });
        if (!existingRecipe) {
            if (req.path.startsWith('/api/')) {
                return res.status(404).json({
                    success: false,
                    message: 'Recipe not found'
                });
            }
            return res.redirect('/404-33413126');
        }

        // Check for duplicate recipe title per user (excluding current recipe)
        if (updateData.title && updateData.title !== existingRecipe.title) {
            const duplicateRecipe = await Recipe.findOne({
                userId: req.userId,
                title: updateData.title,
                recipeId: { $ne: recipeId }
            });

            if (duplicateRecipe) {
                if (req.path.startsWith('/api/')) {
                    return res.status(400).json({
                        success: false,
                        message: 'A recipe with this title already exists. Please choose a different title.'
                    });
                }
                return res.render('edit-recipe', {
                    error: 'A recipe with this title already exists. Please choose a different title.',
                    recipe: existingRecipe,
                    formData: updateData
                });
            }
        }

        // Validate update data
        const validationErrors = validateRecipeData({ ...existingRecipe.toObject(), ...updateData });
        if (validationErrors.length > 0) {
            if (req.path.startsWith('/api/')) {
                return res.status(400).json({
                    success: false,
                    message: validationErrors.join(', ')
                });
            }
            return res.render('edit-recipe', {
                error: validationErrors.join(', '),
                recipe: existingRecipe,
                formData: updateData
            });
        }

        // Update the recipe
        const updatedRecipe = await Recipe.findOneAndUpdate(
            { recipeId: recipeId, userId: req.userId },
            updateData,
            { new: true, runValidators: true }
        );

        if (!updatedRecipe) {
            if (req.path.startsWith('/api/')) {
                return res.status(500).json({
                    success: false,
                    message: 'Failed to update recipe'
                });
            }
            return res.redirect('/error-33413126');
        }

        // Check if this is an API call
        if (req.path.startsWith('/api/')) {
            return res.status(200).json({
                success: true,
                message: 'Recipe updated successfully!',
                recipe: updatedRecipe
            });
        }

        res.redirect('/recipes-33413126');

    } catch (error) {
        console.error('Error updating recipe:', error);
        if (error.name === 'ValidationError') {
            const mongooseErrors = Object.values(error.errors).map(err => err.message);
            if (req.path.startsWith('/api/')) {
                return res.status(400).json({
                    success: false,
                    message: mongooseErrors.join(', ')
                });
            }
            return res.render('edit-recipe', {
                error: mongooseErrors.join(', '),
                recipe: req.body,
                formData: req.body
            });
        }
        if (req.path.startsWith('/api/')) {
            return res.status(500).json({
                success: false,
                message: 'An error occurred while updating the recipe. Please try again.'
            });
        }
        res.redirect('/error-33413126');
    }
};

// Show recipe edit form
const showEditForm = async (req, res) => {
    try {
        const { recipeId } = req.params;

        // Validate recipe ID format
        const pattern = /^R-\d{5}$/;
        if (!pattern.test(recipeId)) {
            return res.redirect('/error-33413126');
        }

        // Find the recipe
        const recipe = await Recipe.findOne({ recipeId: recipeId, userId: req.userId });
        
        if (!recipe) {
            return res.redirect('/404-33413126');
        }

        res.render('edit-recipe', {
            error: null,
            recipe: recipe,
            formData: recipe
        });

    } catch (error) {
        console.error('Error showing edit form:', error);
        res.redirect('/error-33413126');
    }
};

// Delete recipe
const deleteRecipe = async (req, res) => {
    try {
        const { recipeId } = req.body;
        
        // Validate recipe ID format
        if (!recipeId) {
            console.error('Recipe ID is required');
            if (req.path.startsWith('/api/')) {
                return res.status(400).json({
                    success: false,
                    message: 'Recipe ID is required'
                });
            }
            return res.redirect('/error-33413126');
        }
        
        // Check if recipe ID matches the expected format
        const pattern = /^R-\d{5}$/;
        if (!pattern.test(recipeId)) {
            console.error(`Invalid recipe ID format: ${recipeId}`);
            if (req.path.startsWith('/api/')) {
                return res.status(400).json({
                    success: false,
                    message: 'Invalid recipe ID format'
                });
            }
            return res.redirect('/error-33413126');
        }
        
        // Check if recipe exists and belongs to user before deletion
        const existingRecipe = await Recipe.findOne({ recipeId: recipeId, userId: req.userId });
        if (!existingRecipe) {
            console.error(`Recipe with ID ${recipeId} not found`);
            if (req.path.startsWith('/api/')) {
                return res.status(404).json({
                    success: false,
                    message: 'Recipe not found'
                });
            }
            return res.redirect('/404-33413126');
        }
        
        // Delete the recipe
        const deletedRecipe = await Recipe.findOneAndDelete({ recipeId: recipeId, userId: req.userId });
        
        if (!deletedRecipe) {
            console.error(`Failed to delete recipe with ID ${recipeId}`);
            if (req.path.startsWith('/api/')) {
                return res.status(500).json({
                    success: false,
                    message: 'Failed to delete recipe'
                });
            }
            return res.redirect('/error-33413126');
        }
        
        // Recipe deleted successfully
        
        // Check if this is an API call
        if (req.path.startsWith('/api/')) {
            return res.status(200).json({
                success: true,
                message: 'Recipe deleted successfully!',
                recipeId: recipeId
            });
        }
        
        // Redirect to recipe list with success feedback
        res.redirect('/recipes-33413126');
    } catch (error) {
        console.error('Error deleting recipe:', error);
        if (req.path.startsWith('/api/')) {
            return res.status(500).json({
                success: false,
                message: 'An error occurred while deleting the recipe. Please try again.'
            });
        }
        res.redirect('/error-33413126');
    }
};

// Show recipe creation form
const showCreateForm = (req, res) => {
    res.render('add-recipe', {
        error: null,
        success: null,
        formData: {}
    });
};

// Show recipe listing page
const showRecipes = async (req, res) => {
    try {
        const recipes = await Recipe.find({ userId: req.userId });
        res.render('recipeDisplay', { recipes: recipes });
    } catch (error) {
        console.error('Error showing recipes:', error);
        res.redirect('/error-33413126');
    }
};

// Show chef's personal recipes (My Recipes page)
const showMyRecipes = async (req, res) => {
    try {
        const recipes = await Recipe.find({ userId: req.session.userId }).sort({ createdDate: -1 });
        res.render('my-recipes', { 
            recipes: recipes,
            user: req.session.user
        });
    } catch (error) {
        console.error('Error showing my recipes:', error);
        res.redirect('/error-33413126');
    }
};

// Show inventory-based recipe suggestions
const showSuggestedRecipes = async (req, res) => {
    try {
        // Get all inventory items
        const inventory = await InventoryItems.find({});
        
        // Get chef's recipes
        const recipes = await Recipe.find({ userId: req.userId });
        
        // Create suggestions based on available ingredients
        const suggestions = recipes.map(recipe => {
            const availableIngredients = recipe.ingredients.filter(ingredient => {
                return inventory.some(item => 
                    item.ingredientName.toLowerCase().includes(ingredient.toLowerCase()) ||
                    ingredient.toLowerCase().includes(item.ingredientName.toLowerCase())
                );
            });
            
            const cookabilityScore = (availableIngredients.length / recipe.ingredients.length) * 100;
            
            return {
                ...recipe.toObject(),
                availableIngredients,
                missingIngredients: recipe.ingredients.filter(ingredient => 
                    !availableIngredients.includes(ingredient)
                ),
                cookabilityScore: Math.round(cookabilityScore)
            };
        }).filter(recipe => recipe.cookabilityScore > 0)
          .sort((a, b) => b.cookabilityScore - a.cookabilityScore);
        
        // Get inventory optimization suggestions
        const expiringSoon = inventory.filter(item => {
            const expirationDate = new Date(item.expirationDate);
            const threeDaysFromNow = new Date();
            threeDaysFromNow.setDate(threeDaysFromNow.getDate() + 3);
            return expirationDate <= threeDaysFromNow;
        });
        
        const lowStock = inventory.filter(item => item.quantity < 3);
        
        res.render('suggested-recipes', {
            suggestions,
            inventory,
            expiringSoon,
            lowStock,
            user: req.session.user
        });
    } catch (error) {
        console.error('Error showing suggested recipes:', error);
        res.redirect('/error-33413126');
    }
};

// Show recipe deletion form
const showDeleteForm = (req, res) => {
    res.render('delete-recipe');
};

module.exports = {
    getRecipes,
    getRecipeById,
    createRecipe,
    updateRecipe,
    deleteRecipe,
    showCreateForm,
    showEditForm,
    showRecipes,
    showMyRecipes,
    showSuggestedRecipes,
    showDeleteForm
};
