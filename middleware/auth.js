/**
 * Task 2: Authentication Middleware
 * Handles user authentication and authorization
 */

const User = require('../DataModels/User');

// Task 2: Middleware to require authentication
const requireAuth = (req, res, next) => {
    if (!req.session || !req.session.userId) {
        return res.redirect('/login-33413126');
    }
    next();
};

// Task 2: Middleware to require specific role
const requireRole = (roles) => {
    return (req, res, next) => {
        if (!req.session || !req.session.userId) {
            return res.redirect('/login-33413126');
        }
        
        if (!roles.includes(req.session.userRole)) {
            return res.redirect('/error-33413126');
        }
        
        next();
    };
};

// Task 2: Middleware to make user data available to all views
const makeUserDataAvailable = (req, res, next) => {
    if (req.session && req.session.user) {
        res.locals.user = req.session.user;
        res.locals.userRole = req.session.userRole;
    }
    next();
};

module.exports = {
    requireAuth,
    requireRole,
    makeUserDataAvailable
};
