class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

// Turns thrown errors (ours and Mongoose's) into { message } JSON responses.
function errorHandler(err, req, res, next) {
  if (err instanceof HttpError) return res.status(err.status).json({ message: err.message });
  if (err.name === 'ValidationError') {
    return res.status(400).json({ message: Object.values(err.errors).map((e) => e.message).join('. ') });
  }
  if (err.name === 'CastError') return res.status(404).json({ message: 'Not found' });
  if (err.code === 11000) {
    const field = Object.keys(err.keyPattern || {}).filter((k) => k !== 'owner')[0] || 'value';
    return res.status(409).json({ message: `That ${field} is already taken` });
  }
  if (err.type === 'entity.parse.failed') return res.status(400).json({ message: 'Malformed JSON' });
  if (err.expose && err.status < 500) return res.status(err.status).json({ message: err.message }); // other body-parser errors, e.g. 413
  console.error(err);
  res.status(500).json({ message: 'Something went wrong' });
}

// Copies only the listed fields from the request body, so clients can't set owner, _id, etc.
const pick = (obj, fields) => Object.fromEntries(fields.filter((f) => obj?.[f] !== undefined).map((f) => [f, obj[f]]));

// Fixed-window limit per key (client IP by default). Answers 429 with Retry-After once a key runs out.
// ponytail: in-memory, so limits are per process and reset on restart; use a shared store (Redis) if you run several instances.
function rateLimit({ limit, windowMs, key = (req) => req.ip }) {
  const hits = new Map();
  setInterval(() => { const now = Date.now(); for (const [k, h] of hits) if (h.reset <= now) hits.delete(k); }, windowMs).unref();
  return (req, res, next) => {
    const k = key(req), now = Date.now();
    let h = hits.get(k);
    if (!h || h.reset <= now) hits.set(k, (h = { count: 0, reset: now + windowMs }));
    if (++h.count <= limit) return next();
    res.set('Retry-After', String(Math.ceil((h.reset - now) / 1000)));
    res.status(429).json({ message: 'Too many attempts. Try again in a few minutes.' });
  };
}

module.exports = { HttpError, errorHandler, pick, rateLimit };
