---
version: 1
slug: "frontend-src"
primary_target: "frontend/src"
related_targets: []
---

Scope: whole Angular app (frontend/src). Mode: Operate.
Audience/job: recruiter clicking through a seeded demo; modelled user is a cook managing recipes and pantry.
Constraints: Angular 20 standalone + signals, API at /api, PWA kept, WCAG AA, no Bootstrap.
Memorable moment: the pass — recipes hang as paper dockets on a steel rail, ranked by how much of each is already in stock.

## Direction contract
THESIS: The kitchen pass. Recipes are paper dockets clipped to a steel rail; the pantry is the prep list you tick through. Refuses the SaaS sidebar-plus-white-cards dashboard.
OWN-WORLD: Charcoal pass (#2b2d30) with brushed-steel rails; off-white thermal docket paper (#fbfaf6) with zig-zag torn bottoms; ink #232323; one fire red (#d6452b) for stamps, urgency and primary actions; ticket green only for "in stock" ticks. Docket text in a receipt mono (it is printed data); chrome, headings, forms in a condensed workhorse sans. No radius above 3px.
STORY: Within a minute the visitor sees what can be cooked now, what must be used first, and that every recipe and item is editable and translatable.
FIRST VIEWPORT: Top bar (wordmark, Pass / Recipes / Prep list, user). One line of counts. Full-width steel rail with 4–5 dockets hanging, each with coverage stamp. Below, two paper sheets: "Use first" prep list and stock by location. Primary action "New docket" top right in fire red.
FORM: Ticket Rail, position 1 on my ordered list (IMPECCABLE'S PICK), seed key e4193040.
FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance
