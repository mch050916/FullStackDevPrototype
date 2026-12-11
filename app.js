// Builds the Express app. server.js connects to MongoDB and listens; tests import this directly.
const path = require('node:path');
const fs = require('node:fs');
const express = require('express');
const Recipe = require('./models/Recipe');
const InventoryItem = require('./models/InventoryItem');
const { requireAuth } = require('./lib/auth');
const { ownedCrud } = require('./lib/crud');
const { HttpError, errorHandler } = require('./lib/http');

const app = express();
app.disable('x-powered-by');
// Hosts like Render sit one proxy in front; trust it so req.ip (and the rate limits) see the real client.
app.set('trust proxy', 1);
app.use(express.json({ limit: '100kb' }));

const api = express.Router();
api.use('/auth', require('./routes/auth'));
api.use(requireAuth);
api.get('/options', (req, res) => res.json({ ...Recipe.OPTIONS, ...InventoryItem.OPTIONS }));
api.use('/dashboard', require('./routes/dashboard'));
api.use('/recipes', ownedCrud(Recipe, { fields: Recipe.FIELDS, sort: { createdAt: -1 }, label: 'Recipe' }));
api.use('/inventory', ownedCrud(InventoryItem, { fields: InventoryItem.FIELDS, sort: { expirationDate: 1 }, label: 'Item' }));
api.use('/translate', require('./routes/translate'));
api.use((req, res, next) => next(new HttpError(404, 'No such endpoint')));
app.use('/api', api);

// In production the API also serves the built Angular app (npm run build in frontend/).
const webRoot = path.join(__dirname, 'frontend/dist/frontend/browser');
if (fs.existsSync(webRoot)) {
  app.use(express.static(webRoot));
  // Client-side routes get index.html; a missing file (has an extension) stays a 404.
  app.get('/{*path}', (req, res, next) => (path.extname(req.path) ? next() : res.sendFile(path.join(webRoot, 'index.html'))));
}

app.use(errorHandler);

module.exports = app;
