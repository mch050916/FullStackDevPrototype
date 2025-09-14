const express = require('express');
const router = express.Router();
const Session = require('../models/Session');

// Student ID constant for URL endpoints 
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

module.exports = router;