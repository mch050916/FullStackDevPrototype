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

module.exports = { HttpError, errorHandler, pick };
