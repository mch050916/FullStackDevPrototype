/**
 * Error Routes
 * Handles error pages and 404 handling
 */

const express = require('express');
const router = express.Router();

// GET /error-33413126 - Show error page
router.get('/error-33413126', (req, res) => {
    res.render('error');
});

// GET /404-33413126 - Show 404 error page
router.get('/404-33413126', (req, res) => {
    res.render('404Errors');
});

// 404 handler - catch all unmatched routes
router.get('*', (req, res) => {
    res.redirect('/404-33413126');
});

module.exports = router;
