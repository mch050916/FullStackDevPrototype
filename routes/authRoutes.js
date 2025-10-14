/**
 * Authentication Routes
 * Handles user registration, login, and logout endpoints
 */

const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');

// GET /register-33413126 - Show registration form
router.get('/register-33413126', authController.showRegister);

// POST /register-33413126 - Handle user registration
router.post('/register-33413126', authController.register);

// GET /login-33413126 - Show login form
router.get('/login-33413126', authController.showLogin);

// POST /login-33413126 - Handle user login
router.post('/login-33413126', authController.login);

// POST /logout-33413126 - Handle user logout
router.post('/logout-33413126', authController.logout);

// API Routes for Angular Frontend
// POST /api/register-33413126 - Handle user registration via API
router.post('/api/register-33413126', authController.registerAPI);

// POST /api/login-33413126 - Handle user login via API
router.post('/api/login-33413126', authController.loginAPI);

// POST /api/logout-33413126 - Handle user logout via API
router.post('/api/logout-33413126', authController.logoutAPI);

// GET /api/user-33413126 - Get current user info via API
router.get('/api/user-33413126', authController.getCurrentUserAPI);

module.exports = router;
