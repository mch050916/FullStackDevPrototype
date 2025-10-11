/**
 * Home Controller
 * Handles homepage and dashboard functionality
 */

const User = require('../DataModels/User');
const Recipe = require('../DataModels/recipe');
const InventoryItems = require('../DataModels/InventoryItems');

// Show homepage with database statistics
const showHome = async (req, res) => {
    try {
        // Get database statistics
        const userCount = await User.countDocuments();
        const recipeCount = await Recipe.countDocuments();
        const inventoryCount = await InventoryItems.countDocuments();
        
        // Get user's recipe count if they're a chef
        let userRecipeCount = 0;
        if (req.session.userRole === 'chef') {
            userRecipeCount = await Recipe.countDocuments({ userId: req.session.userId });
        }
        
        res.render('index', {
            user: req.session.user,
            userRole: req.session.userRole,
            stats: {
                totalUsers: userCount,
                totalRecipes: recipeCount,
                totalInventory: inventoryCount,
                userRecipes: userRecipeCount
            }
        });
    } catch (error) {
        console.error('Error showing homepage:', error);
        res.redirect('/error-33413126');
    }
};

// API endpoint for dashboard data
const getDashboardData = async (req, res) => {
    try {
        // Get database statistics
        const userCount = await User.countDocuments();
        const recipeCount = await Recipe.countDocuments();
        const inventoryCount = await InventoryItems.countDocuments();
        
        // Get user's recipe count if they're a chef
        let userRecipeCount = 0;
        if (req.session.userRole === 'chef') {
            userRecipeCount = await Recipe.countDocuments({ userId: req.session.userId });
        }
        
        res.json({
            user: req.session.user,
            userRole: req.session.userRole,
            stats: {
                totalUsers: userCount,
                totalRecipes: recipeCount,
                totalInventory: inventoryCount,
                userRecipes: userRecipeCount
            }
        });
    } catch (error) {
        console.error('Error getting dashboard data:', error);
        res.status(500).json({ 
            success: false, 
            message: 'Failed to load dashboard data' 
        });
    }
};

module.exports = {
    showHome,
    getDashboardData
};
