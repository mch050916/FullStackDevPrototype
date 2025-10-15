/**
 * Recipe Routes
 * Handles recipe CRUD operation endpoints
 */

const express = require('express');
const router = express.Router();
const recipeController = require('../controllers/recipeController');
const { requireAuth, requireRole } = require('../middleware/auth');

// GET /recipes-33413126 - Show recipe listing page 
router.get('/recipes-33413126', requireAuth, requireRole(['chef']), recipeController.showRecipes);

// GET /my-recipes-33413126 - Show chef's personal recipes
router.get('/my-recipes-33413126', requireAuth, requireRole(['chef']), recipeController.showMyRecipes);

// GET /suggested-recipes-33413126 - Show inventory-based recipe suggestions
router.get('/suggested-recipes-33413126', requireAuth, requireRole(['chef']), recipeController.showSuggestedRecipes);

// GET /add-recipe-33413126 - Show recipe creation form 
router.get('/add-recipe-33413126', requireAuth, requireRole(['chef']), recipeController.showCreateForm);

// POST /add-recipe-33413126 - Handle recipe creation 
router.post('/add-recipe-33413126', requireAuth, requireRole(['chef']), recipeController.createRecipe);

// GET /delete-recipe-33413126 - Show recipe deletion form 
router.get('/delete-recipe-33413126', requireAuth, requireRole(['chef']), recipeController.showDeleteForm);

// POST /delete-recipe-33413126 - Handle recipe deletion 
router.post('/delete-recipe-33413126', requireAuth, requireRole(['chef']), recipeController.deleteRecipe);

// GET /edit-recipe-33413126/:recipeId - Show recipe edit form
router.get('/edit-recipe-33413126/:recipeId', requireAuth, requireRole(['chef']), recipeController.showEditForm);

// POST /edit-recipe-33413126/:recipeId - Handle recipe update
router.post('/edit-recipe-33413126/:recipeId', requireAuth, requireRole(['chef']), recipeController.updateRecipe);

// API Routes for recipes
// GET /api/recipes-33413126 - Get all recipes for user 
router.get('/api/recipes-33413126', requireAuth, requireRole(['chef']), recipeController.getRecipes);

// POST /api/add-recipe-33413126 - Create new recipe via API 
router.post('/api/add-recipe-33413126', requireAuth, requireRole(['chef']), recipeController.createRecipe);

// GET /api/recipe-33413126/:recipeId - Get recipe by ID 
router.get('/api/recipe-33413126/:recipeId', requireAuth, requireRole(['chef']), recipeController.getRecipeById);

// POST /api/delete-recipe-33413126 - Delete recipe via API 
router.post('/api/delete-recipe-33413126', requireAuth, requireRole(['chef']), recipeController.deleteRecipe);

// POST /api/update-recipe-33413126/:recipeId - Update recipe via API 
router.post('/api/update-recipe-33413126/:recipeId', requireAuth, requireRole(['chef']), recipeController.updateRecipe);

module.exports = router;
