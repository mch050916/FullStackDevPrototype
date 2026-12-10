const express = require('express');
const User = require('../models/User');
const { HttpError, rateLimit } = require('../lib/http');
const { hashPassword, verifyPassword, issueToken, requireAuth } = require('../lib/auth');

const router = express.Router();

// Admins are created with `npm run seed`, not by signing up.
const SELF_SERVICE_ROLES = ['chef', 'manager'];

const DUMMY_HASH = '00000000000000000000000000000000:' + '0'.repeat(128);

// Slows password guessing and sign-up spam: 20 attempts per IP per 15 minutes, shared by both routes.
const attempts = rateLimit({ limit: 20, windowMs: 15 * 60_000 });

const session = (user) => ({ token: issueToken(user), user });

router.post('/register', attempts, async (req, res) => {
  const { email, password, fullname, role = 'chef' } = req.body ?? {};
  const problem = User.passwordProblem(password);
  if (problem) throw new HttpError(400, problem);
  if (!SELF_SERVICE_ROLES.includes(role)) throw new HttpError(400, 'Role must be chef or manager');

  const user = await User.create({ email, fullname, role, passwordHash: await hashPassword(password) });
  res.status(201).json(session(user));
});

router.post('/login', attempts, async (req, res) => {
  const { email, password } = req.body ?? {};
  if (typeof email !== 'string' || typeof password !== 'string') throw new HttpError(400, 'Email and password are required');
  const user = await User.findOne({ email: email.trim().toLowerCase() });
  // Hash even when the email is unknown, so response time doesn't reveal which emails exist.
  const ok = await verifyPassword(password, user?.passwordHash ?? DUMMY_HASH);
  if (!user || !ok) {
    throw new HttpError(401, 'Wrong email or password');
  }
  res.json(session(user));
});

router.get('/me', requireAuth, async (req, res) => {
  const user = await User.findById(req.user.id);
  if (!user) throw new HttpError(401, 'Please sign in');
  res.json(user);
});

module.exports = router;
