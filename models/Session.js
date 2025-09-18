const mongoose = require('mongoose');

/**
 * Session Schema 
 */
const sessionSchema = new mongoose.Schema({
    userId: {
        type: String,
        required: true,
        ref: 'User',
        match: /^U-\d{5}$/ // Must match User's userId format
    },
    
    email: {
        type: String,
        required: true,
        lowercase: true
    },
    
    role: {
        type: String,
        required: true,
        enum: ['admin', 'chef', 'manager']
    },
    
    fullname: {
        type: String,
        required: true
    },
    
    createdAt: {
        type: Date,
        default: Date.now,
        expires: 24 * 60 * 60 
    },
    
    isActive: {
        type: Boolean,
        default: true
    }
});

/**
 * Indexes for better query performance 
 */
sessionSchema.index({ userId: 1 }); 
sessionSchema.index({ email: 1 }); 
sessionSchema.index({ createdAt: 1 }, { expireAfterSeconds: 24 * 60 * 60 });

/**
 * Create session 
 */
sessionSchema.statics.createSession = async function(user) {
    // Remove any existing sessions for this user first
    await this.deleteMany({ userId: user.userId });
    
    // Create new session
    const session = new this({
        userId: user.userId,
        email: user.email,
        role: user.role,
        fullname: user.fullname
    });
    
    return await session.save();
};

/**
 * Find the active session by user id 
 */
sessionSchema.statics.findActiveSession = async function(userId) {
    return await this.findOne({ userId: userId, isActive: true });
};

/**
 * End the session 
 */
sessionSchema.statics.endSession = async function(userId) {
    const result = await this.updateMany(
        { userId: userId, isActive: true },
        { isActive: false }
    );
    return result.modifiedCount > 0;
};


module.exports = mongoose.model('Session', sessionSchema);
