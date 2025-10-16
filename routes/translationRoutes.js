/**
 * Translation Routes
 * API endpoints for HD task 2
 */

const express = require('express');
const router = express.Router();
const { translateRecipe, getSupportedLanguages, translateIngredients } = require('../controllers/translationController');
const { requireAuth } = require('../middleware/auth');

// Apply authentication middleware to all translation routes
router.use(requireAuth);

// Get supported languages
router.get('/api/languages-33413126', getSupportedLanguages);

// Translate recipe text
router.post('/api/translate-recipe-33413126', translateRecipe);

// Translate recipe ingredients
router.post('/api/translate-ingredients-33413126', translateIngredients);

module.exports = router;
