/**
 * CloudKitchen Pro Server
 * Main application entry point
 */

// api key for hd task 2
require('dotenv').config();

const express = require('express');
const path = require('path');
const mongoose = require('mongoose');
const cors = require('cors');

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
const translationRoutes = require('./routes/translationRoutes');

// Import middleware
const { makeUserDataAvailable } = require('./middleware/auth');

const app = express();
const PORT = 8080;

// Connect to MongoDB
connectToMongoDB();

// Middleware
app.use(cors({
  origin: ['http://localhost:4200', 'http://118.139.70.153:4200'], // Allow Angular frontend
  credentials: true 
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static('public'));
app.use('/node_modules', express.static(path.join(__dirname, 'node_modules')));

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
app.use('/', translationRoutes);
app.use('/', errorRoutes);

// Start server
app.listen(PORT, '0.0.0.0', () => {
    console.log(`CloudKitchen Pro server running on http://0.0.0.0:${PORT}`);
    console.log(`External access: http://118.139.70.153:${PORT}`);
}); 