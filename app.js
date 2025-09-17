const express = require('express');
const path = require('path');
const { connectToMongoDB } = require('./db/connection');

const app = express();
const PORT = process.env.PORT || 8080;

// Student ID constant for URL endpoints
const STUDENT_ID = '33413126';

// Set EJS as templating engine
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// Middleware
app.use(express.urlencoded({ extended: false }));
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// Serve Bootstrap CSS
app.use('/css', express.static(path.join(__dirname, 'node_modules/bootstrap/dist/css')));

// Serve Bootstrap JavaScript
app.use('/js', express.static(path.join(__dirname, 'node_modules/bootstrap/dist/js')));

// Routes
const authRoutes = require('./routes/auth');
const recipeRoutes = require('./routes/recipes');
const inventoryRoutes = require('./routes/inventory');
app.use('/api', authRoutes);
app.use('/api/recipes', recipeRoutes);
app.use('/api/inventory', inventoryRoutes);

// Home page route
app.get('/', async (req, res) => {
    try {
        // Check if user is logged in by looking for userId in query 
        const userId = req.query.userId;
        let user = null;
        
        if (userId) {
            // Check if the session is active 
            const Session = require('./models/Session');
            const session = await Session.findActiveSession(userId);
            
            if (session) {
                user = {
                    userId: session.userId,
                    email: session.email,
                    role: session.role,
                    fullname: session.fullname
                };
            }
        }
        
        // Import models for database statistics
        const User = require('./models/User');
        const Recipe = require('./models/Recipe');
        const Inventory = require('./models/Inventory');
        const Session = require('./models/Session');
        
        // Get database statistics
        const stats = {
            totalUsers: await User.countDocuments(),
            totalRecipes: await Recipe.countDocuments(),
            totalInventoryItems: await Inventory.countDocuments(),
            activeSessions: await Session.countDocuments({ isActive: true }),
            usersByRole: await User.aggregate([
                { $group: { _id: '$role', count: { $sum: 1 } } }
            ]),
            recentUsers: await User.find().sort({ createdAt: -1 }).limit(5).select('fullname role createdAt'),
            inventoryByCategory: await Inventory.aggregate([
                { $group: { _id: '$category', count: { $sum: 1 } } }
            ]),
            lowStockItems: await Inventory.countDocuments({ 
                $expr: { $lte: ['$quantity', '$minThreshold'] } 
            })
        };
        
        res.render('index', { 
            title: 'CloudKitchen Pro - Home',
            success: req.query.success,
            error: req.query.error,
            user: user,
            stats: stats
        });
    } catch (error) {
        console.error('Home route error:', error);
        res.render('index', { 
            title: 'CloudKitchen Pro - Home',
            success: req.query.success,
            error: req.query.error,
            user: null,
            stats: null
        });
    }
});

// Connect to MongoDB and start server
async function startServer() {
    try {
        await connectToMongoDB();
        app.listen(PORT, () => {
            console.log(`CloudKitchen Pro server running on http://localhost:${PORT}`);
        });
    } catch (error) {
        console.error('Failed to start server:', error);
        process.exit(1);
    }
}

startServer();

