# CloudKitchen Pro

[![CI](https://github.com/mch050916/FullStackDevPrototype/actions/workflows/ci.yml/badge.svg)](https://github.com/mch050916/FullStackDevPrototype/actions/workflows/ci.yml)

A recipe book and kitchen inventory in one app. It ranks your recipes by how much of each is already in your pantry, and flags what has to be used first.

**Live demo:** https://cloudkitchen-pro.onrender.com (sign in as `chef@cloudkitchen.test` / `Kitchen#2025`; the free host sleeps when idle, so the first load can take about a minute)

Started as a Monash University full-stack assignment (plain HTML, then EJS, then Angular). This version is a clean rebuild of the backend and a redesigned frontend.

**Stack:** Angular 20 (standalone components, signals, zoneless) · Node.js + Express 5 · MongoDB + Mongoose 8 · installable PWA

![The pass: recipes hang on a rail as dockets, ranked by what's in stock](docs/screenshots/pass.png)

## What it does

- **The pass (dashboard):** recipes hang on a rail as paper dockets, ranked by pantry coverage ("83% stocked, still need lemon juice"), plus a use-first list of items expiring within a week. Admins also see kitchen-wide stats.
- **Recipes:** create, edit, delete, search and filter by meal. Each ingredient is ticked if it's in stock. Ingredients and steps can be translated into Spanish, Japanese or Simplified Chinese (Google Translate).
- **Prep list (inventory):** everything in stock, soonest use-by first, with filters for location and "past use-by" / "use this week".
- **Accounts:** register and sign in. Every recipe and pantry item belongs to its owner; nobody else can read or change it.

## Run it locally

You need Node 22+ and MongoDB running on `localhost:27017`.

```bash
npm install                 # API
npm --prefix frontend install
cp .env.example .env        # optional: TOKEN_SECRET, GOOGLE_TRANSLATE_API_KEY
npm run seed                # demo accounts + sample data
npm run dev                 # API on http://localhost:8080
npm --prefix frontend start # app on http://localhost:4200 (proxies /api)
```

Demo accounts (password `Kitchen#2025`): `chef@cloudkitchen.test` and `admin@cloudkitchen.test`. The sign-in page has one-click buttons for both.

For a single-server setup, run `npm --prefix frontend run build`; Express then serves the built app at http://localhost:8080.

## Deploy (Render + MongoDB Atlas, both free)

1. In [MongoDB Atlas](https://www.mongodb.com/cloud/atlas), create a free cluster and a database user, allow access from `0.0.0.0/0` (Render's free plan has no fixed IP), and copy the connection string.
2. In [Render](https://render.com), choose **New → Blueprint**, pick this repo, and paste the connection string as `MONGODB_URI` when asked. `render.yaml` sets up the build, a generated `TOKEN_SECRET`, and Node 22.

The service seeds the demo accounts every time it starts, so their data resets on each deploy or wake-up. Free instances sleep after 15 idle minutes; the first request after that takes 30–60 seconds. Translation stays off until you add `GOOGLE_TRANSLATE_API_KEY` (set a budget in Google Cloud first).

## Tests

```bash
npm test
```

API tests (`test/api.test.js`) run against a throwaway database on the local MongoDB. They cover sign-up/sign-in, token checks, per-user data isolation, validation (including the purchase/expiry date rule), rate limiting and the recipe-suggestion ranking. GitHub Actions runs them, plus a production build of the frontend, on every push.

## Layout

```
server.js            connect to MongoDB, start listening
app.js               Express app: /api routes, serves the built frontend
lib/auth.js          scrypt password hashing, signed bearer tokens, requireAuth
lib/crud.js          owner-scoped CRUD router (used by recipes and inventory)
lib/http.js          HttpError + one error handler that turns Mongoose errors into 4xx JSON
models/              User, Recipe, InventoryItem (the schemas are the single source of validation)
routes/              auth, dashboard (stats + suggestions), translate
scripts/seed.js      demo data
frontend/src/app/    api.ts (types + HTTP), session.ts (auth state, interceptor, guards),
                     shell.ts, docket.ts, pages/*
```

## API

All routes are under `/api` and, except `auth`, need `Authorization: Bearer <token>`.

| Method | Path | |
|---|---|---|
| POST | `/auth/register`, `/auth/login` | returns `{ token, user }` |
| GET | `/auth/me` | current user |
| GET | `/options` | allowed meal types, cuisines, units, categories, locations |
| GET | `/dashboard` | counts, expiring items, suggestions (+ admin stats) |
| GET POST | `/recipes` | list / create |
| GET PUT DELETE | `/recipes/:id` | read / update / delete |
| GET POST | `/inventory` | list / create |
| GET PUT DELETE | `/inventory/:id` | read / update / delete |
| GET | `/translate/languages` | supported languages |
| POST | `/translate` | `{ texts, target }` → `{ texts }` (503 when no API key is set) |

Errors are always `{ message }` with a 4xx/5xx status.

## Screenshots

| Recipes | Prep list |
|---|---|
| ![Recipes rail](docs/screenshots/recipes.png) | ![Prep list sorted by use-by date](docs/screenshots/prep-list.png) |
| **Admin view** | **Mobile** |
| ![Admin dashboard with kitchen-wide stats](docs/screenshots/admin.png) | <img src="docs/screenshots/pass-mobile.png" alt="The pass on a phone" width="260"> |

## Known limits

- Rate limits live in memory: 20 sign-in/sign-up attempts per IP per 15 minutes, 30 translations per user per minute. They reset on restart and aren't shared between instances.
- Tokens are stateless (12-hour expiry). Deleting a user doesn't revoke a token they already have.
