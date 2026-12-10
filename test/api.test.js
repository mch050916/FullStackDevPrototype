// End-to-end API checks against a real MongoDB.
// Needs mongod running; set TEST_MONGODB_URI to point elsewhere. Drops the database, so its name must end in -test.
const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const mongoose = require('mongoose');
const app = require('../app');
const { suggestRecipes } = require('../routes/dashboard');
const { rateLimit } = require('../lib/http');

const DB = process.env.TEST_MONGODB_URI || 'mongodb://127.0.0.1:27017/cloudkitchen-test';
if (!new URL(DB).pathname.endsWith('-test')) throw new Error(`Refusing to drop ${DB}: test database names must end in -test`);
let server, base;

before(async () => {
  await mongoose.connect(DB, { serverSelectionTimeoutMS: 3000 });
  await mongoose.connection.dropDatabase();
  await mongoose.connection.syncIndexes();
  server = app.listen(0);
  base = `http://127.0.0.1:${server.address().port}/api`;
});

after(async () => {
  server?.close();
  await mongoose.connection.dropDatabase();
  await mongoose.disconnect();
});

async function call(method, path, body, token) {
  const res = await fetch(base + path, {
    method,
    headers: { 'content-type': 'application/json', ...(token && { authorization: `Bearer ${token}` }) },
    body: body && JSON.stringify(body),
  });
  return { status: res.status, body: res.status === 204 ? null : await res.json() };
}

const signUp = (email, extra = {}) =>
  call('POST', '/auth/register', { email, password: 'Str0ng!pass', fullname: 'Test User', ...extra });

const recipe = {
  title: 'Pasta', chef: 'Me', ingredients: ['200g spaghetti', 'salt'], instructions: ['Boil'],
  mealType: 'Dinner', cuisineType: 'Italian', prepTime: 10, difficulty: 'Easy', servings: 2,
};

test('register, login, and password never leaves the server', async () => {
  const reg = await signUp('a@test.dev');
  assert.equal(reg.status, 201);
  assert.ok(reg.body.token);
  assert.equal(reg.body.user.passwordHash, undefined);

  assert.equal((await signUp('a@test.dev')).status, 409, 'duplicate email');
  assert.equal((await signUp('weak@test.dev', { password: 'short' })).status, 400, 'weak password');
  assert.equal((await signUp('x@test.dev', { role: 'admin' })).status, 400, 'cannot self-register as admin');

  assert.equal((await call('POST', '/auth/login', { email: 'A@test.dev', password: 'nope' })).status, 401);
  const login = await call('POST', '/auth/login', { email: 'A@test.dev', password: 'Str0ng!pass' });
  assert.equal(login.status, 200);
  assert.equal((await call('GET', '/auth/me', null, login.body.token)).body.email, 'a@test.dev');
});

test('protected routes reject missing or forged tokens', async () => {
  assert.equal((await call('GET', '/recipes')).status, 401);
  assert.equal((await call('GET', '/recipes', null, 'eyJzdWIiOiIxIn0.forged')).status, 401);
});

test('recipes: CRUD scoped to the owner', async () => {
  const alice = (await signUp('alice@test.dev')).body.token;
  const bob = (await signUp('bob@test.dev')).body.token;

  const created = await call('POST', '/recipes', { ...recipe, owner: 'ignored' }, alice);
  assert.equal(created.status, 201);
  const id = created.body.id;

  assert.equal((await call('POST', '/recipes', recipe, alice)).status, 409, 'duplicate title per user');
  assert.equal((await call('POST', '/recipes', recipe, bob)).status, 201, 'same title fine for another user');
  assert.equal((await call('POST', '/recipes', { ...recipe, title: 'X', mealType: 'Brunch' }, alice)).status, 400);

  assert.equal((await call('GET', `/recipes/${id}`, null, bob)).status, 404, 'bob cannot read alice');
  assert.equal((await call('PUT', `/recipes/${id}`, { title: 'Hacked' }, bob)).status, 404);
  assert.equal((await call('DELETE', `/recipes/${id}`, null, bob)).status, 404);

  const updated = await call('PUT', `/recipes/${id}`, { servings: 6 }, alice);
  assert.equal(updated.body.servings, 6);
  assert.equal((await call('GET', '/recipes', null, alice)).body.length, 1);
  assert.equal((await call('DELETE', `/recipes/${id}`, null, alice)).status, 204);
  assert.equal((await call('GET', '/recipes/not-an-id', null, alice)).status, 404);
});

test('inventory: dates are validated together on create and update', async () => {
  const token = (await signUp('pantry@test.dev')).body.token;
  const item = {
    ingredientName: 'Spaghetti', quantity: 1, unit: 'kg', category: 'Grains', location: 'Pantry',
    cost: 3.456, purchaseDate: '2025-01-01', expirationDate: '2025-06-01',
  };
  const created = await call('POST', '/inventory', item, token);
  assert.equal(created.status, 201);
  assert.equal(created.body.cost, 3.46);

  const bad = await call('PUT', `/inventory/${created.body.id}`, { expirationDate: '2024-12-01' }, token);
  assert.equal(bad.status, 400);
  assert.match(bad.body.message, /before the purchase date/);

  const dash = await call('GET', '/dashboard', null, token);
  assert.equal(dash.body.counts.inventory, 1);
  assert.equal(dash.body.counts.expired, 1);
  assert.equal(dash.body.admin, undefined, 'non-admins get no global stats');
});

test('translate without an API key reports 503, bad input 400', async () => {
  const token = (await signUp('tr@test.dev')).body.token;
  delete process.env.GOOGLE_TRANSLATE_API_KEY;
  assert.equal((await call('POST', '/translate', { texts: ['hi'], target: 'xx' }, token)).status, 400);
  assert.equal((await call('POST', '/translate', { texts: ['hi'], target: 'es' }, token)).status, 503);
});

test('suggestRecipes ranks by how much of the recipe is in stock', () => {
  const recipes = [
    { _id: 1, title: 'A', ingredients: ['400g spaghetti', 'eggs', 'pancetta'] },
    { _id: 2, title: 'B', ingredients: ['tofu'] },
    { _id: 3, title: 'C', ingredients: ['Eggs', 'milk'] },
  ];
  const stock = [{ ingredientName: 'Spaghetti' }, { ingredientName: 'Eggs' }, { ingredientName: 'Milk' }];
  const result = suggestRecipes(recipes, stock);
  assert.deepEqual(result.map((r) => [r.title, r.score]), [['C', 100], ['A', 67]]);
  assert.deepEqual(result[1].missing, ['pancetta']);
});

test('rateLimit lets `limit` requests through per key, then answers 429', () => {
  const limit = rateLimit({ limit: 2, windowMs: 60_000 });
  const run = (ip) => {
    let passed = false, status = 200, headers = {};
    const res = { set: (k, v) => (headers[k] = v), status: (s) => ((status = s), res), json: () => res };
    limit({ ip }, res, () => (passed = true));
    return { passed, status, headers };
  };
  assert.ok(run('1.1.1.1').passed);
  assert.ok(run('1.1.1.1').passed);
  const blocked = run('1.1.1.1');
  assert.equal(blocked.status, 429);
  assert.ok(Number(blocked.headers['Retry-After']) > 0);
  assert.ok(run('2.2.2.2').passed, 'other clients are unaffected');
});
