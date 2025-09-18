/**
 * User schema
 */

const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
    userId: {
        type: String,
        required: true,
        unique: true,
        match: /^U-\d{5}$/,
        default: function() {
            // Generate userId in format U-XXXXX
            const count = Math.floor(Math.random() * 99999) + 1;
            return `U-${count.toString().padStart(5, '0')}`;
        }
    },
    email: {
        type: String,
        required: true,
        unique: true,
        lowercase: true,
        trim: true,
        match: [/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/, 'Please enter a valid email']
    },
    password: {
        type: String,
        required: true,
        minlength: 8,
        validate: {
            validator: function(password) {
                // Password complexity: 8+ chars, uppercase, lowercase, number, special char
                const hasUpperCase = /[A-Z]/.test(password);
                const hasLowerCase = /[a-z]/.test(password);
                const hasNumbers = /\d/.test(password);
                const hasSpecialChar = /[!@#$%^&*(),.?":{}|<>]/.test(password);
                return hasUpperCase && hasLowerCase && hasNumbers && hasSpecialChar;
            },
            message: 'Password must contain at least 8 characters with uppercase, lowercase, number, and special character'
        }
    },
    fullname: {
        type: String,
        required: true,
        trim: true,
        minlength: 2,
        maxlength: 100,
        match: [/^[a-zA-Z\s\-']+$/, 'Full name can only contain letters, spaces, hyphens, and apostrophes']
    },
    role: {
        type: String,
        required: true,
        enum: ['admin', 'chef', 'manager'],
        default: 'chef'
    },
    phone: {
        type: String,
        required: true,
        match: [/^\+?[\d\s\-\(\)]+$/, 'Please enter a valid phone number']
    }
}, {
    timestamps: true // This adds createdAt and updatedAt automatically
});

// Method to compare password (simple string comparison)
userSchema.methods.comparePassword = function(candidatePassword) {
    return candidatePassword === this.password;
};

// Task 1: Method to get user summary
userSchema.methods.getSummary = function() {
    return {
        userId: this.userId,
        email: this.email,
        fullname: this.fullname,
        role: this.role,
        phone: this.phone,
        createdAt: this.createdAt,
        updatedAt: this.updatedAt
    };
};

// Create and export the User model
const User = mongoose.model('User', userSchema);

module.exports = User;
