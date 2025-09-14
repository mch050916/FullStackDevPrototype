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

// Home route
app.get('/', (req, res) => {
    res.render('index', { title: 'CloudKitchen Pro - Home' });
});

// Connect to MongoDB and start server
async function startServer() {
    try {
        await connectToMongoDB();
        app.listen(PORT, () => {
            console.log(`CloudKitchen Pro server running on http://localhost:${PORT}`);
            console.log(`Student ID: ${STUDENT_ID} - All endpoints include this ID`);
        });
    } catch (error) {
        console.error('Failed to start server:', error);
        process.exit(1);
    }
}

startServer();

