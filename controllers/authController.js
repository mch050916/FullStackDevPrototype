/**
 * Authentication Controller
 * Handles user registration, login, and logout
 */

const User = require('../DataModels/User');

// User Registration
const register = async (req, res) => {
    try {
        const { email, password, fullname, role, phone } = req.body;
        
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
            role,
            phone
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
        
        // Set session
        req.session.userId = user.userId;
        req.session.userRole = user.role;
        req.session.user = user.getSummary();
        
        res.redirect('/');
        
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

module.exports = {
    register,
    login,
    logout,
    showRegister,
    showLogin
};
