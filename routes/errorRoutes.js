/**
 * Error Routes
 * Handles error pages and 404 handling
 */

const express = require('express');
const path = require('path');
const router = express.Router();

// GET /error-33413126 - Show error page
router.get('/error-33413126', (req, res) => {
    res.sendFile(path.join(__dirname, '../views', 'error.html'));
});

// GET /404-33413126 - Show 404 error page
router.get('/404-33413126', (req, res) => {
    res.sendFile(path.join(__dirname, '../views', '404Errors.html'));
});

// 404 handler - catch all unmatched routes
router.get('*', (req, res) => {
    res.redirect('/404-33413126');
});

module.exports = router;
