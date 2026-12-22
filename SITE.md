# SITE.md — Live Elevated

The architecture map for the app: what every surface is, the data model behind
it, and how the pieces connect. Pairs with `DESIGN.md` (the visual system) and
the generated `/llms.txt` (the AI-crawler manifest). Keep this current when
routes, tables, or integrations change.

- **Live:** https://vitality-tracker-mauve.vercel.app (canonical domain: https://liveelevated.fit, pending DNS)
- **Stack:** Next.js 16 (App Router, TypeScript) · Tailwind v3 · Neon serverless
  Postgres · Clerk (auth) · Vercel (hosting) · mobile-first PWA (`max-w-md`)
- **Repo:** dinof777/vitality-tracker

## Who it serves

Anyone who trains, anywhere: it is an online app with no single town or region. Live Elevated Pro is for personal
trainers, boutique gyms, studios and online coaches.

## Two products, one codebase

1. **The training app** — the original single-user workout PWA (public, no login).
2. **Live Elevated Pro** — a multi-tenant, white-label layer where each gym/trainer
   gets a branded space at `/g/<slug>`, behind Clerk auth for trainers.

---

## Routes

### Training app (public)
| Route | What it is |
|---|---|
| `/` | Home — a first-time visitor (no saved profile) is sold with `ConsumerMarketing` (hero, features, builder walkthrough, SyncroFit callout); a returning visitor gets the unchanged fast quick-build (length · focus · intensity · equipment) or a scheduled plan day, plus a low-key link back to `/welcome` |
| `/welcome` | Standalone host for `ConsumerMarketing` — the same consumer sales pitch as `/`'s first-time state, shareable/revisitable on its own URL |
| `/exercises` | The 227-exercise illustrated library; search, tap for detail, + to a routine |
| `/routines` | Reusable blueprints — build, favorite, delete, send to SyncroFit |
| `/routines/[routineId]` | Routine detail — reorder, send to SyncroFit, **SyncroFit Activity** card |
| `/plan` | Weekly plan across the 4 pillars (strength/cardio/balance/flexibility) |
| `/daily5` | Daily mobility checklist + streak |
| `/log`, `/workout/[workoutId]` | Logging surfaces (progressive-overload spine) |
| `/settings` | Profile — trainer/trainee, saved routines, history |
| `/setup` | First-run profile wizard — goals-first: Goal (4 tiles) → Focus drill-down (muscle tree, or rehab areas for the Recover/Rehab goal) → Equipment → Intensity |
| `GET /api/taxonomy/regions` | Public, no auth — the admin-managed muscle-group region hierarchy (`{ region, groups[] }[]`), for the builder's REGION tiles |

### Live Elevated Pro — trainer admin (Clerk-protected)
| Route | What it is |
|---|---|
| `/pro` | Public marketing/landing page (no auth) — Hero → Who it's for → Features (8 cards, incl. the poster + train-anywhere) → Put it on your website → Train clients anywhere → How it works (4 steps) → SyncroFit callout → FAQ → Pricing → CTA |
| `/sign-in`, `/sign-up` | Clerk auth |
| `/onboarding` | Create a gym → Clerk Organization + tenant row + slug |
| `/dashboard` | Trainer home |
| `/dashboard/exercises` | Custom exercises + per-gym renames (aliases); governed muscle-group/tag pickers |
| `/dashboard/equipment` | Custom equipment (dedup + "did you mean?") |
| `/g/<slug>/branding` | Brand autopilot (paste URL → logo/colors/name) + pickers |
| `/admin/equipment` | Global equipment-catalog moderation queue — approve/reject/merge a gym's proposed piece (admins only) |
| `/admin/taxonomy` | Muscle-group + tag lifecycle at both scopes — rename, merge, archive/delete, promote/demote scope, via the disclosure-row pattern; muscle groups can also be grouped into a parent region ("Upper Body" → Chest/Back/Shoulders…), 2 levels max (admins only) |
| `/admin/exercises` | Exercise lifecycle at both scopes — edit any exercise, archive/delete, move it between shared and gym-owned, via the same disclosure-row pattern (admins only) |

### Live Elevated Pro — public tenant surfaces
| Route | What it is |
|---|---|
| `/g/<slug>` | The gym's branded landing |
| `/g/<slug>/exercises` | The gym's library (global + custom, aliases applied) |
| `/g/<slug>/build` | Generate a workout from the gym's library → QR + Send to SyncroFit |
| `/g/<slug>/poster` | Print-ready QR poster for the front desk/wall. `?layout=poster` (default, portrait, one page) or `?layout=handout` (landscape, 2-up per sheet). Own light "paper" surface (DESIGN.md §9), not the dark app theme — public, no auth gate |

### Infra
`/llms.txt`, `/<page>.md` (both from the public page list in `lib/ai-pages.ts`; add a new public page there and in
`lib/ai-links.mjs`), `/robots.txt`, `/sitemap.xml`, `/manifest.webmanifest`.

---

## Data model (Neon Postgres)

`supabase/schema.sql` is the full current state — run it to stand up a fresh
database. `supabase/migrations/NNNN_*.sql` are the incremental steps for a
database that already exists; every change lands in both so they can't drift.

- **exercises** — the master library. `is_global` rows = shared 227; a gym's
  custom exercises carry `tenant_id`. `equipment` is the 9-value enum;
  `equipment_catalog_id` links custom-equipment exercises.
- **routines / routine_exercises / workouts / log_entries** — training data;
  `log_entries` is the progressive-overload spine (`side` for unilateral).
  All but `routine_exercises` carry **`device_id`** (`0014`) — the anonymous
  per-visitor owner, a uuid in the httpOnly `vt_device` cookie. Every consumer
  API route filters on it via `lib/device.ts`; `routine_exercises` is scoped
  through its parent routine. See `SECURITY.md` §4.
- **mobility_logs** — Daily 5. Unique on **(`device_id`, `logged_date`)**, not
  on the date alone: a table-wide unique date meant one Daily 5 row for every
  visitor at once. `GET /api/mobility` with no `?date=` returns the device's
  logged days, which is what lets a cleared store restore its streak;
  localStorage stays authoritative while the app runs — see
  `docs/DAILY5_STREAK_PERSISTENCE.md`.
- **tenants** — white-label gyms (`slug`, `branding` jsonb, `clerk_org_id`, `plan`).
- **clients** — a trainer's/gym's roster of trainees (`name`, `contact`,
  `owner_user_id` scopes to the trainer who created them; the gym owner sees
  every trainer's). Reconciled into `schema.sql`/migrations in `0012` — it
  shipped to production and was queried app-wide before ever landing in
  version control (same drift `0001` repaired for `exercises.tags`).
- **tenant_workouts** — a gym's saved/reusable workout circuits (the durable
  library a trainer builds up via `lib/tenant-workouts.ts`); `share_links` are
  created from these (`share_links.workout_id`). Also reconciled in `0012`.
- **share_links** — a tokenized, public share of a workout/circuit
  (`lib/share.ts`); a client opens `/s/<token>` with no login, and SyncroFit
  feedback correlates back via `circuit.id = token`. Optionally attached to a
  `client_id` and/or a `tenant_workouts.workout_id`; `opens` counts views.
  Also reconciled in `0012`.
- **client_profiles** — trainer-managed trainee enrichment, 1:1 with
  `clients` (`client_id` is its own PK): `goals`/`equipment` (freeform
  `text[]`), `notes` (**trainer-private, never in a trainee-facing read
  shape**), `height_cm`, `goal_weight_kg`, `portal_token` +
  `portal_token_created_at` (the trainee-portal link, reuses
  `newShareToken()`), `portal_consent_at` (persisted proof of the consent
  tick — a link can't be issued without it), `syncrofit_user_scoped_id`
  (column ships now; the activity-fallback join that uses it is a later
  fast-follow). Added in `0013`.
- **client_metrics** — a trainee's biometric time series (`weight_kg`,
  `hrv_ms`, check-constrained, extensible). "Starting" value is the earliest
  row per `client_id` + `metric_type`, not a separate column. `recorded_by`
  defaults `'trainer'` and is forced server-side — MVP has no trainee write
  path. Added in `0013`.
- **exercise_aliases** — per-tenant local renames of an *exercise's* display
  name. This is the mechanism that's genuinely "local, never leaves the gym" —
  see the taxonomy note below, which doesn't have an equivalent.
- **equipment_catalog** + **tenant_equipment** — global deduped equipment
  taxonomy (status: core/approved/pending/rejected/merged) + per-gym usage.
  Predates `taxonomy_terms` and hasn't been migrated onto it — see below.
- **taxonomy_terms** + **tenant_terms** — the same governed model for every
  other vocabulary a trainer can extend (muscle groups, tags). `exercises.muscle_group`
  and `exercises.tags` hold display values validated against it on write.
  `taxonomy_terms.parent_id` (self-referencing, `muscle_group` kind only) groups
  muscle groups into an admin-managed region — "Legs" is an ordinary
  `muscle_group` row that happens to have children (Quads/Hamstrings/Glutes/
  Calves/Hip Flexors/Hips), and 0007 seeds the full tree (Core→Obliques,
  Back→Spine/T-Spine, Shoulders→Rear Delts/Traps, Arms→Biceps/Triceps/Grip,
  Legs→…) plus the three new canon leaves it introduces (Biceps, Triceps,
  Obliques). Strictly 2 levels, enforced in app code (`checkSetParent` in
  `lib/taxonomy.ts`), not a DB trigger. The workout builder reads the tree
  (`fetchRegionHierarchy` in `lib/taxonomy-db.ts`, or `GET /api/taxonomy/regions`)
  — `groups` is PARENT-INCLUSIVE (`[region_name, ...children]`, since the
  parent is itself a real value exercises are tagged to) — and turns it into
  the goals-first focus picker's parent tiles via `lib/profile.ts#regionFocus`
  / `#muscleDrillDownNodes`.
- **syncrofit_events** — inbound import/completion feedback from SyncroFit.

Multi-tenancy: app-level scoping — every tenant query filters by
`currentTenant().id` (resolved from the Clerk org). `lib/scoped-db.ts` is the
mandatory query helper; isolation is unit-tested.

---

## Integrations

- **SyncroFit** (interval-timer iOS app) — workouts hand off as timed circuits
  via deep link (`syncrofit://run` / legacy `intervaltimer://import-circuit`);
  `circuit.id` = the routine id so feedback correlates. SyncroFit POSTs
  `circuit.imported` / `circuit.completed` to `POST /api/syncrofit/events`, which
  surfaces as engagement analytics on the routine card + routines list.
- **Clerk** — trainer auth; Organizations = tenancy.
- **Gemini (nano-banana)** — generated the lime-on-carbon exercise illustrations.

---

## Key libraries (`lib/`)

`exercises` (the 227 + equipment order/labels) · `workout-generator`
(time-budgeted, accepts a custom pool + seeded RNG) · `exercise-mode` /
`exercise-intensity` / `pillars` (classifiers) · `tenant` / `current-tenant` /
`tenant-library` / `scoped-db` (multi-tenancy) · `taxonomy` (the vocabulary
governance engine — normalize, synonym folding, fuzzy dedup, promotion rules) /
`taxonomy-db` (its server-side reads/writes) / `equipment-normalize` (a shim over
it) · `exercise-dedup` (near-duplicate exercise names → offer the alias, never fork) ·
`syncrofit` / `syncrofit-events` (integration) · `profile` (params + choices) ·
`lifecycle` (add/update/delete/move-scope rules, pure + unit-tested) /
`lifecycle-db` (its usage-count queries).

### Goals-first profile: goal → focus drill-down → equipment → intensity

`lib/pillars.ts#Goal` is 4 values — `general_health`, `build_muscle`,
`weight_loss`, `recover_rehab` — surfaced as `GOAL_CHOICES` tiles on `/setup`
(also reused, minus `recover_rehab`, by `/plan`'s per-plan goal picker;
`recover_rehab` doesn't model rehab-stage progression in weekly pillar
planning, so `/plan` filters it out and Home hides "Plan my week" for a
`recover_rehab` profile). `Profile.focus` narrows WHAT within that goal, via
ONE shared component — `components/workout/MuscleDrillDown.tsx` — fed one of
two trees from `lib/profile.ts`:

- `muscleDrillDownNodes(regions)` — the muscle-group tree (a Full Body leaf +
  one parent tile per admin-managed region, drilling to its children, + every
  remaining muscle group as a flat leaf). Used by `/setup` (goals 1–3) and by
  `BuilderControls` (the personal Home builder AND the gym build page, via
  `TenantBuilderControls` — same component, same tree, never two pickers).
- `rehabDrillDownNodes()` — the Physical Therapy umbrella as a single parent
  tile drilling to the per-joint `REHAB_AREA_FOCUSES` (knee/shoulder/ankle in
  v1, generated from `lib/tags.ts#tagsInCategory('area')`). Used by `/setup`
  when the goal is `recover_rehab`.

Tapping a parent tile selects the whole area (e.g. all of "Legs") AND reveals
its children to narrow further; tapping a revealed child narrows the
selection to just that one.

`Profile.focus` is the SAVED default (set at onboarding, editable via
`/setup` again). Each generated workout can REFINE it for that one session
without touching the saved default — `app/page.tsx`'s `refineFocus` state
patches `BuilderControls`' focus tile locally and is never persisted by
itself; an explicit "Set as my default" affordance in the sheet
(`BuilderControls`' `onSetDefaultFocus`) is the only path that writes it back
to the saved profile.

### Lifecycle: add · update · delete · move scope

Everything a trainer or admin owns (exercises, muscle groups, tags) has the same
four operations, governed by `lib/lifecycle`:

- **Delete means archive when it's in use.** `routine_exercises` and `log_entries`
  CASCADE off `exercises`, so hard-deleting a trained exercise destroys the history
  it's the evidence for. Unused records are really deleted; anything referenced
  sets `archived_at` — it leaves pickers, filters and generation but every
  routine and logged set still resolves, and it can be restored.
- **Scope moves both ways.** Promoting (one gym → shared) is always allowed:
  strictly more people can see it. **Demoting is blocked while other gyms depend
  on it**, and the refusal names them — merge first, then move.
- Renaming a term carries its exercises with it (muscle groups are stored by
  display value, tags by slug), so a rename can't orphan anything.

Trainers get add/update/delete for their own gym's exercises at
`/dashboard/exercises`; admins get all four plus scope at `/admin/exercises` and
`/admin/taxonomy`. Both admin screens are built on the same shared component
pair — see "Disclosure row" in `DESIGN.md` §6.

### How a trainer-extensible field stays clean

Every vocabulary a trainer can extend runs the same three rules (`lib/taxonomy`):
normalize → fold known synonyms → fuzzy-match for typos, then tier the result.

For muscle groups and tags (`taxonomy_terms`) there are really only **two**
tiers in play: **canon** (curated, `core`/`approved` status, global) and
**proposed** (this gym's addition — `pending` status globally, live for them
immediately). There is no third "local" taxonomy tier: a new term is always a
shared `taxonomy_terms` row from the moment it's created, just linked to one
gym via `tenant_terms` until `PROMOTION_THRESHOLD` gyms independently propose
the same thing and it self-promotes. ("Local, never leaves the gym" describes
`exercise_aliases` — a per-tenant rename of an *exercise's* display name — not
a taxonomy term. Don't conflate the two mechanisms.)

Trainers are never blocked — only promotion to the shared vocabulary is gated,
and the review queue stays small because most gaps self-promote before an admin
ever sees them. Merges rewrite the referencing exercises, so nothing orphans.

Equipment runs the same engine (`lib/equipment-normalize` is a thin shim over
`lib/taxonomy`) but still lives in its own table, `equipment_catalog` — it
predates `taxonomy_terms` and hasn't been migrated onto it. `TermKind` includes
`'equipment'` for when that migration happens; today only `muscle_group` and
`tag` actually read/write `taxonomy_terms`.

### Adding a new trainer-extensible vocabulary field

This pattern has been generalized twice now (equipment → muscle groups/tags)
and will likely be reused for the next one. Steps, in order:

1. **Add the kind** — extend `TermKind` in `lib/taxonomy.ts`, and add a
   synonym map for it (`Record<string, string>`, empty object is fine to
   start) wired into the `SYNONYMS` lookup.
2. **Add the label** — add the field's singular/plural to `FIELD_LABEL` /
   `FIELD_LABEL_PLURAL` in `lib/vocabulary.ts`. Surfaces import the label from
   here; never hardcode it inline.
3. **Add a drift guard** — add a case to `lib/vocabulary.test.ts` that fails
   the build if a surface hardcodes the field's name instead of importing the
   label (follow the existing `findOffenders`-style checks in that file).
   Centralizing a label without a matching guard is exactly how the pre-M2
   wording drift happened — don't skip this step. (This file belongs to Theo;
   coordinate rather than editing it yourself.)
4. **Add the DB column/constraint** — a migration adding the `kind` value to
   `taxonomy_terms`'s `kind` check constraint (or a new table, if the field
   doesn't fit the shared shape), following `supabase/migrations/0001_taxonomy.sql`.
5. **Wire the API routes** — a trainer-scoped route (model:
   `app/api/tenant/taxonomy/route.ts`) using `addTerm` / `tenantTerms` from
   `lib/taxonomy-db.ts`; an admin route (model:
   `app/api/admin/taxonomy/route.ts`) for rename/merge/promote/demote/delete.
6. **Add lifecycle coverage** — a usage-count query in `lib/lifecycle-db.ts`
   (model: `termUsage`) feeding `deleteEffect` / `checkScopeMove` from
   `lib/lifecycle.ts`, and an admin UI built on `LifecycleRow` +
   `ScopeSelect` (see `DESIGN.md` §6) rather than a bespoke list.
