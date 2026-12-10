const express = require('express');
const { HttpError, rateLimit } = require('../lib/http');

const LANGUAGES = { es: 'Spanish', zh: 'Chinese (Simplified)', ja: 'Japanese' };
const MAX_TEXTS = 50;
const MAX_LENGTH = 2000;

const router = express.Router();

let client;
function translator() {
  if (!process.env.GOOGLE_TRANSLATE_API_KEY) throw new HttpError(503, 'Translation is not configured on this server');
  if (!client) {
    const { Translate } = require('@google-cloud/translate').v2;
    client = new Translate({ key: process.env.GOOGLE_TRANSLATE_API_KEY });
  }
  return client;
}

router.get('/languages', (req, res) => res.json(LANGUAGES));

// POST { texts: string[], target: 'es' | 'zh' | 'ja' } -> { texts: string[] }, same order.
// Each call spends Google Translate quota: 30 per user per minute.
router.post('/', rateLimit({ limit: 30, windowMs: 60_000, key: (req) => req.user.id }), async (req, res) => {
  const { texts, target } = req.body ?? {};
  if (!LANGUAGES[target]) throw new HttpError(400, `Language must be one of: ${Object.keys(LANGUAGES).join(', ')}`);
  const valid = Array.isArray(texts) && texts.length > 0 && texts.length <= MAX_TEXTS &&
    texts.every((t) => typeof t === 'string' && t.length <= MAX_LENGTH);
  if (!valid) throw new HttpError(400, `Send 1 to ${MAX_TEXTS} texts of up to ${MAX_LENGTH} characters`);

  try {
    const [translated] = await translator().translate(texts, { to: target, format: 'text' });
    res.json({ texts: [].concat(translated) });
  } catch (err) {
    if (err instanceof HttpError) throw err;
    console.error('Translation failed:', err.message);
    throw new HttpError(502, 'The translation service did not respond, try again shortly');
  }
});

module.exports = router;
