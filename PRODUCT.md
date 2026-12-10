# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users
Primary audience: recruiters and interviewers reviewing the author's GitHub portfolio, who open the app, sign in with a seeded demo account and click through it in a few minutes. The in-app user it models is a cook (chef/manager role) keeping track of their own recipes and what is in their kitchen.

## Product Purpose
CloudKitchen Pro keeps a personal recipe book next to a kitchen inventory, so the cook can see what is about to expire and which recipes they can already make. Success for the portfolio: a reviewer understands the app and its full-stack scope within a minute of signing in, and nothing looks broken or unfinished.

## Positioning
Recipes and pantry live in one place and talk to each other: the dashboard ranks your recipes by how much of each is already in stock and flags items about to expire.

## Operating Context
Monash University full-stack unit project (FIT2095), rebuilt as a portfolio piece. Runs locally: Express + MongoDB API, Angular 20 SPA, installable as a PWA. Demo accounts come from `npm run seed` (chef and admin).

## Capabilities and Constraints
- Accounts: register/login (roles chef, manager; admin via seed only). Admins also see global stats.
- Recipes: create, edit, delete, search/filter; title unique per user; 1–20 ingredients, 1–15 steps; enums for meal type, cuisine, difficulty.
- Inventory: create, edit, delete; units, categories, locations are fixed lists served by `/api/options`; expiry and low-stock status.
- Dashboard: counts, inventory value, expiring soon, "cook now" suggestions, admin breakdowns.
- Translation of a recipe's ingredients and steps into Spanish, Japanese or Simplified Chinese via Google Translate (needs an API key; the UI must degrade gracefully without it).
- PWA: service worker and manifest stay.

## Brand Commitments
Name "CloudKitchen Pro" stays. The old logo, colours and Bootstrap look are not binding.

## Evidence on Hand
Seeded sample recipes and pantry items (`scripts/seed.js`). No real users, testimonials or metrics; do not invent any.

## Product Principles
- Demo-ready: every screen has meaningful seeded content and an honest empty state.
- Connect the two halves: surface pantry facts on recipes and recipe facts on the pantry wherever it is cheap.
- Show the engineering through behaviour (validation, errors, ownership), not through marketing copy.

## Accessibility & Inclusion
WCAG 2.1 AA contrast, keyboard operable, labelled form controls.
