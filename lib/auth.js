// Password hashing (scrypt) and signed bearer tokens (HMAC-SHA256), Node stdlib only.
const crypto = require('node:crypto');
const { HttpError } = require('./http');

const TOKEN_TTL_SECONDS = 60 * 60 * 12;

let secret = process.env.TOKEN_SECRET;
if (!secret) {
  if (process.env.NODE_ENV === 'production') throw new Error('TOKEN_SECRET must be set in production');
  secret = crypto.randomBytes(32).toString('hex');
  console.warn('TOKEN_SECRET not set: using a random secret, sessions end when the server restarts');
}

const scrypt = (password, salt) =>
  new Promise((resolve, reject) => crypto.scrypt(password, salt, 64, (err, key) => (err ? reject(err) : resolve(key))));

async function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  return `${salt}:${(await scrypt(password, salt)).toString('hex')}`;
}

async function verifyPassword(password, stored) {
  const [salt, hash] = String(stored).split(':');
  if (!salt || !hash) return false;
  const expected = Buffer.from(hash, 'hex');
  const actual = await scrypt(password, salt);
  return expected.length === actual.length && crypto.timingSafeEqual(expected, actual);
}

const sign = (data) => crypto.createHmac('sha256', secret).update(data).digest('base64url');

function issueToken(user) {
  const payload = { sub: String(user._id), role: user.role, exp: Math.floor(Date.now() / 1000) + TOKEN_TTL_SECONDS };
  const body = Buffer.from(JSON.stringify(payload)).toString('base64url');
  return `${body}.${sign(body)}`;
}

function readToken(token) {
  const parts = String(token).split('.');
  if (parts.length !== 2) return null;
  const [body, signature] = parts;
  const expected = Buffer.from(sign(body));
  const given = Buffer.from(signature);
  if (expected.length !== given.length || !crypto.timingSafeEqual(expected, given)) return null;
  try {
    const payload = JSON.parse(Buffer.from(body, 'base64url').toString());
    return payload.exp > Date.now() / 1000 ? payload : null;
  } catch {
    return null;
  }
}

// ponytail: stateless tokens, a deleted user or changed role keeps access until the token expires (12h).
// Look the user up here if that matters.
function requireAuth(req, res, next) {
  const header = req.get('authorization') || '';
  const payload = header.startsWith('Bearer ') && readToken(header.slice(7));
  if (!payload) return next(new HttpError(401, 'Please sign in'));
  req.user = { id: payload.sub, role: payload.role };
  next();
}

module.exports = { hashPassword, verifyPassword, issueToken, requireAuth };
