/**
 * Report Routes
 * Handles report generation and display endpoints (Admin only)
 */

const express = require('express');
const router = express.Router();
const reportController = require('../controllers/reportController');
const { requireAuth, requireRole } = require('../middleware/auth');

// GET /reports-33413126 - Show reports dashboard 
router.get('/reports-33413126', requireAuth, requireRole(['admin']), reportController.showReports);

// GET /inventory-report-33413126 - Generate detailed inventory report 
router.get('/inventory-report-33413126', requireAuth, requireRole(['admin']), reportController.generateInventoryReport);

// GET /user-report-33413126 - Generate user activity report
router.get('/user-report-33413126', requireAuth, requireRole(['admin']), reportController.generateUserReport);

module.exports = router;
