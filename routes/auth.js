const express = require('express');
const router = express.Router();
const { body, validationResult } = require('express-validator');
const User = require('../models/User');
const Session = require('../models/Session');
const STUDENT_ID = '33413126';

// Authentication middleware 
const requireAuth = async (req, res, next) => {
    try {
        const userId = req.query.userId || req.body.userId;
        
        if (!userId) {
            return res.status(401).json({ error: 'User ID required for authentication' });
        }
        
        const session = await Session.findActiveSession(userId);
        
        if (!session) {
            return res.status(401).json({ error: 'No active session found. Please login.' });
        }
        
        req.user = {
            userId: session.userId,
            email: session.email,
            role: session.role,
            fullname: session.fullname
        };
        
        next();
    } catch (error) {
        console.error('Authentication error:', error);
        res.status(500).json({ error: 'Authentication check failed' });
    }
};
router.requireAuth = requireAuth;

// GET route to display registration form
router.get(`/register-${STUDENT_ID}`, (req, res) => {
    res.render('register', { 
        title: 'User Registration',
        errors: [],
        formData: {}
    });
});

// POST route to handle user registration
router.post(`/register-${STUDENT_ID}`, [
    // Validation 
    body('fullname')
        .trim()
        .isLength({ min: 2, max: 50 })
        .withMessage('Full name must be between 2 to 50 characters')
        .matches(/^[a-zA-Z\s]+$/)
        .withMessage('Full name can only contain letters and spaces'),
    
    body('email')
        .isEmail()
        .normalizeEmail()
        .withMessage('Please provide a valid email address'),
    
    body('phone')
        .matches(/^(\+61|0)[2-9][0-9]{8}$/)
        .withMessage('Please provide an Australian phone number'),
    
    body('password')
        .isLength({ min: 8 })
        .withMessage('Password must be at least 8 characters long')
        .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]+$/)
        .withMessage('Password must contain at least one uppercase letter, one lowercase letter, one number, and one special character'),
    
    body('confirmPassword')
        .custom((value, { req }) => {
            if (value !== req.body.password) {
                throw new Error('Password confirmation does not match password');
            }
            return true;
        }),
    
    body('role')
        .isIn(['chef', 'manager', 'admin'])
        .withMessage('Role must be either chef, manager, or admin')
], async (req, res) => {
    try {
        // Check for validation errors
        const errors = validationResult(req);
        
        if (!errors.isEmpty()) {
            return res.render('register', {
                title: 'User Registration',
                errors: errors.array(),
                formData: req.body
            });
        }
        
        // Check if the user already exists
        const existingUser = await User.findOne({ email: req.body.email });
        if (existingUser) {
            return res.render('register', {
                title: 'User Registration',
                errors: [{ msg: 'Email address is already registered' }],
                formData: req.body
            });
        }
        
        // Create new user
        const newUser = new User({
            fullname: req.body.fullname,
            email: req.body.email,
            phone: req.body.phone,
            password: req.body.password, 
            role: req.body.role
        });
        
        // Save user to database
        await newUser.save();
        
        // Create session for the new user
        const newSession = new Session({
            userId: newUser.userId,
            email: newUser.email,
            role: newUser.role,
            fullname: newUser.fullname,
            isActive: true
        });
        
        await newSession.save();
        
        // Redirect to home page with success message
        res.redirect(`/?success=Registration successful! Welcome ${newUser.fullname}`);
        
    } catch (error) {
        console.error('Registration error:', error);
        res.render('register', {
            title: 'User Registration',
            errors: [{ msg: 'Registration failed. Please try again.' }],
            formData: req.body
        });
    }
});

// GET route to display login form
router.get(`/login-${STUDENT_ID}`, (req, res) => {
    res.render('login', {
        title: 'User Login',
        errors: [],
        formData: {}
    });
});

// POST route to handle user login
router.post(`/login-${STUDENT_ID}`, [
    // Validation for login 
    body('email')
        .isEmail()
        .normalizeEmail()
        .withMessage('Please provide a valid email address'),
    
    body('password')
        .notEmpty()
        .withMessage('Password is required')
], async (req, res) => {
    try {
        // Check for validation errors
        const errors = validationResult(req);
        
        if (!errors.isEmpty()) {
            return res.render('login', {
                title: 'User Login',
                errors: errors.array(),
                formData: req.body
            });
        }
        
        // Find user by email
        const user = await User.findOne({ email: req.body.email });
        
        if (!user) {
            return res.render('login', {
                title: 'User Login',
                errors: [{ msg: 'Invalid email or password' }],
                formData: req.body
            });
        }
        
        // Password verification 
        const isPasswordValid = user.comparePassword(req.body.password);
        
        if (!isPasswordValid) {
            return res.render('login', {
                title: 'User Login',
                errors: [{ msg: 'Invalid email or password' }],
                formData: req.body
            });
        }
        
        // Create new session for the user
        const newSession = new Session({
            userId: user.userId,
            email: user.email,
            role: user.role,
            fullname: user.fullname,
            isActive: true
        });
        
        await newSession.save();
        
        // Redirect to home page if success
        res.redirect(`/?success=Login successful! Welcome back ${user.fullname}`);
        
    } catch (error) {
        console.error('Login error:', error);
        res.render('login', {
            title: 'User Login',
            errors: [{ msg: 'Login failed. Please try again.' }],
            formData: req.body
        });
    }
});

// GET route to handle user logout
router.get(`/logout-${STUDENT_ID}`, async (req, res) => {
    try {
        const userId = req.query.userId;
        
        if (userId) {
            // End the user's session
            await Session.endSession(userId);
        }
        
        // Redirect to home page with logout message
        res.redirect('/?success=You have been logged out successfully');
        
    } catch (error) {
        console.error('Logout error:', error);
        res.redirect('/?error=Logout failed. Please try again.');
    }
});

module.exports = router;