const mongoose = require('mongoose');

/**
 * User Schema
 */
const userSchema = new mongoose.Schema({
     // Auto-generated unique identifier in U-XXXXX format
    userId: {
        type: String,
        required: true,
        unique: true,
        match: /^U-\d{5}$/, // Regex ensures format U-XXXXX where X is a digit
        default: function() {
            const count = Math.floor(Math.random() * 100000);
            return `U-${count.toString().padStart(5, '0')}`;
        }
    },
    
    email: {
        type: String,
        required: true,
        unique: true, 
        lowercase: true, 
        match: /^[^\s@]+@[^\s@]+\.[^\s@]+$/ 
    },
    
    password: {
        type: String,
        required: true,
        minlength: 8, // Minimum 8 characters
        validate: {
            validator: function(password) {
                // Password validation: 
                // (?=.*[a-z]) - at least one lowercase letter
                // (?=.*[A-Z]) - at least one uppercase letter  
                // (?=.*\d) - at least one digit
                // (?=.*[@$!%*?&]) - at least one special character
                return /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]+$/.test(password);
            },
            message: 'Password must contain at least one uppercase letter, one lowercase letter, one number, and one special character'
        }
    },
    
    fullname: {
        type: String,
        required: true,
        minlength: 2,
        maxlength: 100,
        match: /^[a-zA-Z\s\-']+$/ // Only letters, spaces, hyphens, and apostrophes allowed
    },
    
    // User's role defining access permissions in the system
    role: {
        type: String,
        required: true,
        enum: ['admin', 'chef', 'manager'] // Only these three roles are allowed
    },
    
    // User's phone no
    phone: {
        type: String,
        required: true,
        match: /^(\+61|0)[2-9][0-9]{8}$/ 
    }
}, {
    timestamps: true 
});

/**
 * Verify password 
 */
userSchema.methods.comparePassword = function(candidatePassword) {
    return this.password === candidatePassword;
};

/**
 * Better query perfromance 
 */
userSchema.index({ email: 1 }); 
userSchema.index({ userId: 1 }); 

module.exports = mongoose.model('User', userSchema);
