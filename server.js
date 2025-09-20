/**
 * CloudKitchen Pro Server
 * Main application entry point with MongoDB integration and MVC structure
 */

const express = require('express');
const path = require('path');
const session = require('express-session');
const mongoose = require('mongoose');

// Import database connection
const { connectToMongoDB } = require('./db/connection');

// Import models
const User = require('./DataModels/User');
const Recipe = require('./DataModels/recipe');
const InventoryItems = require('./DataModels/InventoryItems');

// Import routes
const authRoutes = require('./routes/authRoutes');
const homeRoutes = require('./routes/homeRoutes');
const recipeRoutes = require('./routes/recipeRoutes');
const inventoryRoutes = require('./routes/inventoryRoutes');
const reportRoutes = require('./routes/reportRoutes');
const errorRoutes = require('./routes/errorRoutes');

// Import middleware
const { makeUserDataAvailable } = require('./middleware/auth');

const app = express();
const PORT = 8080;

// Connect to MongoDB
connectToMongoDB();

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static('public'));
app.use('/node_modules', express.static(path.join(__dirname, 'node_modules')));

// Task 2: Session middleware for user authentication
app.use(session({
    secret: 'cloudkitchen-pro-secret-key-33413126',
    resave: false,
    saveUninitialized: false,
    cookie: {
        secure: false, // Set to true in production with HTTPS
        maxAge: 24 * 60 * 60 * 1000 // 24 hours
    }
}));

// Make user data available to all views
app.use(makeUserDataAvailable);

// Set EJS as view engine
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// Use routes
app.use('/', homeRoutes);
app.use('/', authRoutes);
app.use('/', recipeRoutes);
app.use('/', inventoryRoutes);
app.use('/', reportRoutes);
app.use('/', errorRoutes);

// Start server
app.listen(PORT, () => {
    console.log(`CloudKitchen Pro server running on http://localhost:${PORT}`);
    console.log(`Environment: ${process.env.NODE_ENV || 'development'}`);
});