/**
 * Home Routes
 * Handles homepage and dashboard endpoints
 */

const express = require('express');
const router = express.Router();
const homeController = require('../controllers/homeController');
const { requireAuth } = require('../middleware/auth');

// GET / - Show homepage with database statistics
router.get('/', requireAuth, homeController.showHome);

module.exports = router;
