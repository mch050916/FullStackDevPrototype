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

// GET /api/dashboard-33413126 - Get dashboard data via API
router.get('/api/dashboard-33413126', requireAuth, homeController.getDashboardData);

module.exports = router;
