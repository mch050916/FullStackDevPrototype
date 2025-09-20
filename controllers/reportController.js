/**
 * Report Controller
 * Handles report generation and display (Admin only)
 */

const User = require('../DataModels/User');
const Recipe = require('../DataModels/recipe');
const InventoryItems = require('../DataModels/InventoryItems');

// Show reports dashboard
const showReports = async (req, res) => {
    try {
        // Get comprehensive statistics
        const totalUsers = await User.countDocuments();
        const totalRecipes = await Recipe.countDocuments();
        const totalInventory = await InventoryItems.countDocuments();
        
        // Get user statistics by role
        const usersByRole = await User.aggregate([
            { $group: { _id: '$role', count: { $sum: 1 } } }
        ]);
        
        // Get recipe statistics by meal type
        const recipesByMealType = await Recipe.aggregate([
            { $group: { _id: '$mealType', count: { $sum: 1 } } }
        ]);
        
        // Get inventory statistics by category
        const inventoryByCategory = await InventoryItems.aggregate([
            { $group: { _id: '$category', count: { $sum: 1 } } }
        ]);
        
        // Get inventory statistics by location
        const inventoryByLocation = await InventoryItems.aggregate([
            { $group: { _id: '$location', count: { $sum: 1 } } }
        ]);
        
        // Get expired and expiring soon items
        const today = new Date();
        const nextWeek = new Date(today.getTime() + 7 * 24 * 60 * 60 * 1000);
        
        const expiredItems = await InventoryItems.countDocuments({
            expirationDate: { $lt: today }
        });
        
        const expiringSoonItems = await InventoryItems.countDocuments({
            expirationDate: { $gte: today, $lte: nextWeek }
        });
        
        // Calculate total inventory value
        const inventoryValueResult = await InventoryItems.aggregate([
            { $group: { _id: null, totalValue: { $sum: { $multiply: ['$cost', '$quantity'] } } } }
        ]);
        const totalInventoryValue = inventoryValueResult.length > 0 ? inventoryValueResult[0].totalValue : 0;
        
        res.render('reports', {
            user: req.session.user,
            userRole: req.session.userRole,
            stats: {
                totalUsers,
                totalRecipes,
                totalInventory,
                expiredItems,
                expiringSoonItems,
                totalInventoryValue: totalInventoryValue.toFixed(2)
            },
            breakdowns: {
                usersByRole,
                recipesByMealType,
                inventoryByCategory,
                inventoryByLocation
            }
        });
        
    } catch (error) {
        console.error('Error generating reports:', error);
        res.redirect('/error-33413126');
    }
};

// Generate detailed inventory report
const generateInventoryReport = async (req, res) => {
    try {
        const inventoryItems = await InventoryItems.find({})
            .sort({ expirationDate: 1 });
        
        res.json({
            success: true,
            data: inventoryItems,
            message: 'Inventory report generated successfully'
        });
        
    } catch (error) {
        console.error('Error generating inventory report:', error);
        res.status(500).json({
            success: false,
            message: 'Error generating inventory report'
        });
    }
};

// Generate user activity report
const generateUserReport = async (req, res) => {
    try {
        const users = await User.find({})
            .sort({ createdAt: -1 });
        
        // Get recipe counts per user
        const userRecipeCounts = await Recipe.aggregate([
            { $group: { _id: '$userId', recipeCount: { $sum: 1 } } }
        ]);
        
        // Get inventory counts per user
        const userInventoryCounts = await InventoryItems.aggregate([
            { $group: { _id: '$userId', inventoryCount: { $sum: 1 } } }
        ]);
        
        // Combine data
        const usersWithStats = users.map(user => {
            const recipeCount = userRecipeCounts.find(urc => urc._id === user.userId)?.recipeCount || 0;
            const inventoryCount = userInventoryCounts.find(uic => uic._id === user.userId)?.inventoryCount || 0;
            
            return {
                ...user.toObject(),
                recipeCount,
                inventoryCount
            };
        });
        
        res.json({
            success: true,
            data: usersWithStats,
            message: 'User report generated successfully'
        });
        
    } catch (error) {
        console.error('Error generating user report:', error);
        res.status(500).json({
            success: false,
            message: 'Error generating user report'
        });
    }
};

module.exports = {
    showReports,
    generateInventoryReport,
    generateUserReport
};
