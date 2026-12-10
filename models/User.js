const mongoose = require('mongoose');
const { toJSON } = require('./json');

const ROLES = ['admin', 'chef', 'manager'];

const userSchema = new mongoose.Schema(
  {
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, 'Please enter a valid email'],
    },
    passwordHash: { type: String, required: true },
    fullname: {
      type: String,
      required: [true, 'Full name is required'],
      trim: true,
      minlength: 2,
      maxlength: 100,
      match: [/^[\p{L}\s\-']+$/u, 'Full name can only contain letters, spaces, hyphens and apostrophes'],
    },
    role: { type: String, enum: ROLES, default: 'chef' },
  },
  { timestamps: true, toJSON: toJSON('passwordHash') },
);

// Checked before hashing, since the schema only ever sees the hash.
function passwordProblem(password) {
  if (typeof password !== 'string' || password.length < 8) return 'Password must be at least 8 characters';
  if (!/[A-Z]/.test(password) || !/[a-z]/.test(password) || !/\d/.test(password) || !/[^A-Za-z0-9]/.test(password)) {
    return 'Password needs an uppercase letter, a lowercase letter, a number and a symbol';
  }
  return null;
}

module.exports = mongoose.model('User', userSchema);
module.exports.ROLES = ROLES;
module.exports.passwordProblem = passwordProblem;
