/**
 * Authentication Controller
 * Handles user registration, login, and logout
 */

const User = require('../DataModels/User');

// User Registration
const register = async (req, res) => {
    try {
        const { email, password, fullname, role } = req.body;
        
        // Check if user already exists
        const existingUser = await User.findOne({ email: email.toLowerCase() });
        if (existingUser) {
            return res.render('register', {
                error: 'Email already exists. Please use a different email.',
                success: null
            });
        }
        
        // Create new user
        const user = new User({
            email: email.toLowerCase(),
            password,
            fullname,
            role
        });
        
        await user.save();
        
        res.render('register', {
            error: null,
            success: 'Registration successful! Please login with your credentials.'
        });
        
    } catch (error) {
        console.error('Registration error:', error);
        let errorMessage = 'Registration failed. Please try again.';
        
        if (error.name === 'ValidationError') {
            const errors = Object.values(error.errors).map(err => err.message);
            errorMessage = errors.join(', ');
        }
        
        res.render('register', {
            error: errorMessage,
            success: null
        });
    }
};

// User Login
const login = async (req, res) => {
    try {
        const { email, password } = req.body;
        
        // Find user by email
        const user = await User.findOne({ email: email.toLowerCase() });
        if (!user) {
            return res.render('login', {
                error: 'Invalid email or password.'
            });
        }
        
        // Check password
        const isMatch = user.comparePassword(password);
        if (!isMatch) {
            return res.render('login', {
                error: 'Invalid email or password.'
            });
        }
        
        // Redirect to dashboard with user ID as query parameter
        res.redirect(`/?userId=${user.userId}`);
        
    } catch (error) {
        console.error('Login error:', error);
        res.render('login', {
            error: 'Login failed. Please try again.'
        });
    }
};

// User Logout
const logout = (req, res) => {
    req.session.destroy((err) => {
        if (err) {
            console.error('Logout error:', err);
        }
        res.redirect('/login-33413126');
    });
};

// Show Registration Form
const showRegister = (req, res) => {
    res.render('register', { 
        error: null,
        success: null 
    });
};

// Show Login Form
const showLogin = (req, res) => {
    res.render('login', { 
        error: null 
    });
};

// API Registration
const registerAPI = async (req, res) => {
    try {
        const { email, password, fullname, role, phone } = req.body;
        
        // Check if user already exists
        const existingUser = await User.findOne({ email: email.toLowerCase() });
        if (existingUser) {
            return res.status(400).json({
                success: false,
                message: 'Email already exists. Please use a different email.'
            });
        }
        
        // Create new user
        const user = new User({
            email: email.toLowerCase(),
            password,
            fullname,
            role,
            phone: phone || '' // Handle missing phone field for existing users
        });
        
        await user.save();
        
        res.status(201).json({
            success: true,
            message: 'Registration successful! Please login with your credentials.',
            user: user.getSummary()
        });
        
    } catch (error) {
        console.error('Registration error:', error);
        let errorMessage = 'Registration failed. Please try again.';
        
        if (error.name === 'ValidationError') {
            const errors = Object.values(error.errors).map(err => err.message);
            errorMessage = errors.join(', ');
        }
        
        res.status(400).json({
            success: false,
            message: errorMessage
        });
    }
};

// API Login
const loginAPI = async (req, res) => {
    try {
        const { email, password } = req.body;
        
        // Find user by email
        const user = await User.findOne({ email: email.toLowerCase() });
        if (!user) {
            return res.status(401).json({
                success: false,
                message: 'Invalid email or password.'
            });
        }
        
        // Check password
        const isMatch = user.comparePassword(password);
        if (!isMatch) {
            return res.status(401).json({
                success: false,
                message: 'Invalid email or password.'
            });
        }
        
        res.json({
            success: true,
            message: 'Login successful!',
            user: user.getSummary(),
            userId: user.userId
        });
        
    } catch (error) {
        console.error('Login error:', error);
        res.status(500).json({
            success: false,
            message: 'Login failed. Please try again.'
        });
    }
};

// API Logout
const logoutAPI = (req, res) => {
    res.json({
        success: true,
        message: 'Logout successful!'
    });
};

// API Get Current User
const getCurrentUserAPI = (req, res) => {
    const userId = req.query.userId || req.body.userId;
    
    if (!userId) {
        return res.status(401).json({
            success: false,
            message: 'User ID required'
        });
    }
    
    // Find user by userId
    User.findOne({ userId: userId })
        .then(user => {
            if (!user) {
                return res.status(404).json({
                    success: false,
                    message: 'User not found'
                });
            }
            
            res.json({
                success: true,
                user: user.getSummary()
            });
        })
        .catch(err => {
            console.error('Error finding user:', err);
            res.status(500).json({
                success: false,
                message: 'Error retrieving user data'
            });
        });
};

module.exports = {
    register,
    login,
    logout,
    showRegister,
    showLogin,
    registerAPI,
    loginAPI,
    logoutAPI,
    getCurrentUserAPI
};
