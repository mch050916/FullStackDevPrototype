/**
 * 
 * Handles user authentication and authorization
 */

const User = require('../DataModels/User');


const requireAuth = (req, res, next) => {
    // Check for userId in query parameters, body, or headers
    const userId = req.query.userId || req.body.userId || req.headers['user-id'];
    
    if (!userId) {
        // For API routes, return JSON error; for page routes, redirect
        if (req.path.startsWith('/api/')) {
            return res.status(401).json({ 
                success: false, 
                message: 'User not authenticated' 
            });
        }
        return res.redirect('/login-33413126');
    }
    
    // Add userId to request for use in controllers
    req.userId = userId;
    next();
};


const requireRole = (roles) => {
    return (req, res, next) => {
        // Check for userId in query parameters, body, or headers
        const userId = req.query.userId || req.body.userId || req.headers['user-id'];
        
        if (!userId) {
            // For API routes, return JSON error; for page routes, redirect
            if (req.path.startsWith('/api/')) {
                return res.status(401).json({ 
                    success: false, 
                    message: 'User not authenticated' 
                });
            }
            return res.redirect('/login-33413126');
        }
        
        // For now, skip role checking since we don't have user role in the new system
        // TODO: Implement role checking if needed
        req.userId = userId;
        next();
    };
};


const makeUserDataAvailable = (req, res, next) => {
    // For the new authentication system, we'll get user data from the database
    // This middleware is mainly for server-side rendering, so we'll keep it simple
    const userId = req.query.userId || req.body.userId || req.headers['user-id'];
    if (userId) {
        req.userId = userId;
    }
    next();
};

module.exports = {
    requireAuth,
    requireRole,
    makeUserDataAvailable
};
