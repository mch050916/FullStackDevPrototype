/**
 * Inventory Controller
 * Handles inventory CRUD operations
 */

const InventoryItems = require('../DataModels/InventoryItems');

// Validation for inventory data
const validateInventoryData = (inventoryData) => {
    const errors = [];
    
    if (!inventoryData.userId || inventoryData.userId.trim() === '') {
        errors.push('User ID is required');
    } else {
        if (!inventoryData.userId.includes('-')) {
            errors.push('User ID must be in format: Name-ID');
        }
    }
    
    if (!inventoryData.ingredientName || inventoryData.ingredientName.trim() === '') {
        errors.push('Ingredient name is required');
    }
    
    if (!inventoryData.quantity || inventoryData.quantity <= 0) {
        errors.push('Quantity must be greater than 0');
    }
    
    if (!inventoryData.unit || inventoryData.unit.trim() === '') {
        errors.push('Unit is required');
    }
    
    const validCategories = ['Vegetables', 'Meat', 'Dairy', 'Grains', 'Fruits', 'Spices', 'Beverages', 'Frozen', 'Canned', 'Other'];
    if (!validCategories.includes(inventoryData.category)) {
        errors.push('Category must be from the list: Vegetables, Meat, Dairy, Grains, Fruits, Spices, Beverages, Frozen, Canned, Other');
    }
    
    // Validate purchase date
    if (!inventoryData.purchaseDate || inventoryData.purchaseDate.trim() === '') {
        errors.push('Purchase date is required');
    } else {
        const purchaseDate = new Date(inventoryData.purchaseDate);
        if (isNaN(purchaseDate.getTime())) {
            errors.push('Purchase date must be in YYYY-MM-DD format');
        }
    }
    
    // Validate expiration date
    if (!inventoryData.expirationDate || inventoryData.expirationDate.trim() === '') {
        errors.push('Expiration date is required');
    } else {
        const expirationDate = new Date(inventoryData.expirationDate);
        if (isNaN(expirationDate.getTime())) {
            errors.push('Expiration date must be in YYYY-MM-DD format');
        }
    }
    
    // Check if expiration date is after purchase date
    if (inventoryData.purchaseDate && inventoryData.expirationDate) {
        const purchaseDate = new Date(inventoryData.purchaseDate);
        const expirationDate = new Date(inventoryData.expirationDate);
        if (!isNaN(purchaseDate.getTime()) && !isNaN(expirationDate.getTime())) {
            if (expirationDate <= purchaseDate) {
                errors.push('Expiration date must be after purchase date');
            }
        }
    }
    
    const validLocations = ['Fridge', 'Pantry', 'Freezer', 'Counter', 'Cabinet', 'Other'];
    if (!validLocations.includes(inventoryData.location)) {
        errors.push('Location must be from the list: Fridge, Pantry, Freezer, Counter, Cabinet, Other');
    }
    
    if (inventoryData.cost < 0) {
        errors.push('Cost cannot be negative');
    }
    
    return errors;
};

// Get all inventory items 
const getInventory = async (req, res) => {
    try {
        const inventoryItems = await InventoryItems.find({ userId: req.session.userId });
        res.json(inventoryItems);
    } catch (error) {
        console.error('Error getting inventory:', error);
        res.redirect('/error-33413126');
    }
};

// Get inventory item by ID
const getInventoryById = async (req, res) => {
    try {
        const inventoryId = req.params.inventoryId;
        const inventoryItem = await InventoryItems.findOne({ inventoryId: inventoryId, userId: req.session.userId });
        
        if (!inventoryItem) {
            return res.redirect('/404-33413126');
        }
        
        res.json(inventoryItem);
    } catch (error) {
        console.error('Error getting inventory item by ID:', error);
        res.redirect('/error-33413126');
    }
};

// Create a new inventory item
const createInventoryItem = async (req, res) => {
    try {
        const inventoryData = req.body;
        
        // Add userId to inventory data
        inventoryData.userId = req.session.userId;
        
        const validationErrors = validateInventoryData(inventoryData);
        if (validationErrors.length > 0) {
            console.error('Inventory validation errors:', validationErrors.join(', '));
            return res.redirect('/error-33413126');
        }
        
        // Generate sequential inventory ID
        const inventoryCount = await InventoryItems.countDocuments() + 1;
        inventoryData.inventoryId = `I-${inventoryCount.toString().padStart(5, '0')}`;
        
        const newInventoryItem = new InventoryItems(inventoryData);
        await newInventoryItem.save();
        res.redirect('/inventory-33413126');
    } catch (error) {
        console.error('Error creating inventory item:', error);
        res.redirect('/error-33413126');
    }
};

// Delete an inventory item
const deleteInventoryItem = async (req, res) => {
    try {
        const { inventoryId } = req.body;
        
        // Validate inventory ID 
        if (!inventoryId) {
            console.error('Inventory ID is required');
            return res.redirect('/error-33413126');
        }
        
        // Check if inventory ID match the expected format
        const pattern = /^I-\d{5}$/;
        if (!pattern.test(inventoryId)) {
            console.error(`Invalid inventory ID format: ${inventoryId}`);
            return res.redirect('/error-33413126');
        }
        
        // Check if inventory item exists and belongs to user before deletion
        const existingInventoryItem = await InventoryItems.findOne({ inventoryId: inventoryId, userId: req.session.userId });
        if (!existingInventoryItem) {
            console.error(`Inventory item with ID ${inventoryId} not found`);
            return res.redirect('/404-33413126');
        }
        
        // Delete the inventory item
        const deletedInventoryItem = await InventoryItems.findOneAndDelete({ inventoryId: inventoryId, userId: req.session.userId });
        
        if (!deletedInventoryItem) {
            console.error(`Failed to delete inventory item with ID ${inventoryId}`);
            return res.redirect('/error-33413126');
        }
        
        // Log successful deletion
        console.log(`Inventory item deleted successfully: ${deletedInventoryItem.ingredientName} (${deletedInventoryItem.inventoryId})`);
        
        // Redirect to inventory list with success feedback
        res.redirect('/inventory-33413126');
    } catch (error) {
        console.error('Error deleting inventory item:', error);
        res.redirect('/error-33413126');
    }
};

// Show inventory creation form
const showCreateForm = (req, res) => {
    res.render('add-inventory');
};

// Show inventory listing page
const showInventory = async (req, res) => {
    try {
        const inventory = await InventoryItems.find({ userId: req.session.userId });
        res.render('inventoryDisplay', { inventory: inventory });
    } catch (error) {
        console.error('Error showing inventory:', error);
        res.redirect('/error-33413126');
    }
};

// Update an inventory item
const updateInventoryItem = async (req, res) => {
    try {
        const { inventoryId } = req.params;
        const updateData = req.body;

        // Validate inventory ID format
        const pattern = /^I-\d{5}$/;
        if (!pattern.test(inventoryId)) {
            console.error(`Invalid inventory ID format: ${inventoryId}`);
            return res.redirect('/error-33413126');
        }

        // Check if inventory item exists and belongs to user
        const existingItem = await InventoryItems.findOne({ inventoryId: inventoryId, userId: req.session.userId });
        if (!existingItem) {
            console.error(`Inventory item with ID ${inventoryId} not found`);
            return res.redirect('/404-33413126');
        }

        // Validate update data
        const validationErrors = validateInventoryData({ ...existingItem.toObject(), ...updateData });
        if (validationErrors.length > 0) {
            console.error('Inventory update validation errors:', validationErrors.join(', '));
            return res.render('edit-inventory', {
                error: validationErrors.join(', '),
                inventoryItem: existingItem,
                formData: updateData
            });
        }

        // Additional date validation for updates
        const purchaseDate = new Date(updateData.purchaseDate || existingItem.purchaseDate);
        const expirationDate = new Date(updateData.expirationDate || existingItem.expirationDate);
        
        if (expirationDate <= purchaseDate) {
            return res.render('edit-inventory', {
                error: 'Expiration date must be after purchase date',
                inventoryItem: existingItem,
                formData: updateData
            });
        }

        // Update the inventory item
        const updatedItem = await InventoryItems.findOneAndUpdate(
            { inventoryId: inventoryId, userId: req.session.userId },
            updateData,
            { new: true, runValidators: false } // Disable validators to avoid schema validation issues
        );

        if (!updatedItem) {
            console.error(`Failed to update inventory item with ID ${inventoryId}`);
            return res.redirect('/error-33413126');
        }

        console.log(`Inventory item updated successfully: ${updatedItem.ingredientName} (${updatedItem.inventoryId})`);
        res.redirect('/inventory-33413126');

    } catch (error) {
        console.error('Error updating inventory item:', error);
        if (error.name === 'ValidationError') {
            const mongooseErrors = Object.values(error.errors).map(err => err.message);
            return res.render('edit-inventory', {
                error: mongooseErrors.join(', '),
                inventoryItem: req.body,
                formData: req.body
            });
        }
        res.redirect('/error-33413126');
    }
};

// Show inventory edit form
const showEditForm = async (req, res) => {
    try {
        const { inventoryId } = req.params;

        // Validate inventory ID format
        const pattern = /^I-\d{5}$/;
        if (!pattern.test(inventoryId)) {
            return res.redirect('/error-33413126');
        }

        // Find the inventory item
        const inventoryItem = await InventoryItems.findOne({ inventoryId: inventoryId, userId: req.session.userId });
        
        if (!inventoryItem) {
            return res.redirect('/404-33413126');
        }

        res.render('edit-inventory', {
            error: null,
            inventoryItem: inventoryItem,
            formData: inventoryItem
        });

    } catch (error) {
        console.error('Error showing edit form:', error);
        res.redirect('/error-33413126');
    }
};

// Show inventory deletion form
const showDeleteForm = (req, res) => {
    res.render('delete-inventory');
};

module.exports = {
    getInventory,
    getInventoryById,
    createInventoryItem,
    updateInventoryItem,
    deleteInventoryItem,
    showCreateForm,
    showEditForm,
    showInventory,
    showDeleteForm
};
