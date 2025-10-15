/**
 * Inventory Routes
 * Handles inventory CRUD operation endpoints
 */

const express = require('express');
const router = express.Router();
const inventoryController = require('../controllers/inventoryController');
const { requireAuth, requireRole } = require('../middleware/auth');

// GET /inventory-33413126 - Show inventory listing page
router.get('/inventory-33413126', requireAuth, inventoryController.showInventory);

// GET /add-inventory-33413126 - Show inventory creation form
router.get('/add-inventory-33413126', requireAuth, inventoryController.showCreateForm);

// POST /add-inventory-33413126 - Handle inventory creation
router.post('/add-inventory-33413126', requireAuth, inventoryController.createInventoryItem);

// GET /delete-inventory-33413126 - Show inventory deletion form
router.get('/delete-inventory-33413126', requireAuth, inventoryController.showDeleteForm);

// POST /delete-inventory-33413126 - Handle inventory deletion
router.post('/delete-inventory-33413126', requireAuth, inventoryController.deleteInventoryItem);

// GET /edit-inventory-33413126/:inventoryId - Show inventory edit form
router.get('/edit-inventory-33413126/:inventoryId', requireAuth, inventoryController.showEditForm);

// POST /edit-inventory-33413126/:inventoryId - Handle inventory update
router.post('/edit-inventory-33413126/:inventoryId', requireAuth, inventoryController.updateInventoryItem);

// API Routes for inventory
// GET /api/inventory-33413126 - Get all inventory items for user
router.get('/api/inventory-33413126', requireAuth, inventoryController.getInventory);

// POST /api/add-inventory-33413126 - Create new inventory item via API
router.post('/api/add-inventory-33413126', requireAuth, requireRole(['chef']), inventoryController.createInventoryItem);

// GET /api/inventory-33413126/:inventoryId - Get inventory item by ID
router.get('/api/inventory-33413126/:inventoryId', requireAuth, inventoryController.getInventoryById);

// POST /api/delete-inventory-33413126 - Delete inventory item via API
router.post('/api/delete-inventory-33413126', requireAuth, inventoryController.deleteInventoryItem);

// POST /api/update-inventory-33413126/:inventoryId - Update inventory item via API
router.post('/api/update-inventory-33413126/:inventoryId', requireAuth, inventoryController.updateInventoryItem);

module.exports = router;
