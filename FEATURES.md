# Features

Inventory of what is in the tree today. One line each: name, what it does, file path. Add, change, or remove a line in the same pull request that adds, changes, or removes the feature.

## Pages / routes

- **Home** (`/`) — marketing until a profile exists, then the workout home. `app/page.tsx`, `components/home/HomeScreen.tsx`
- **Welcome** (`/welcome`) — standalone consumer marketing page. `app/welcome/page.tsx`
- **Pro** (`/pro`) — trainer and gym marketing page; its demo links open the first live showcase gym. `app/pro/page.tsx`, `lib/tenant-directory.ts`
- **Setup** (`/setup`) — profile wizard for goal, focus, equipment, and intensity. `app/setup/page.tsx`
- **Build** (`/build`) — pick exercises, then run the session or save a routine. `app/build/page.tsx`
- **Log** (`/log`) — redirects to a fresh active session. `app/log/page.tsx`
- **Workout** (`/workout/[workoutId]`) — active session; a real id resumes, `active` starts fresh. `app/workout/[workoutId]/page.tsx`
- **Exercises** (`/exercises`) — browse and search the library, open a detail, or add to a routine. `app/exercises/page.tsx`
- **Routines** (`/routines`) — list, create, favorite, and delete this device's routines. `app/routines/page.tsx`
- **Routine** (`/routines/[routineId]`) — edit one routine's exercises, order, and style. `app/routines/[routineId]/page.tsx`
- **Plan** (`/plan`) — build a week and save it as this device's plan. `app/plan/page.tsx`
- **Daily 5** (`/daily5`) — daily checklist and streak. `app/daily5/page.tsx`
- **Settings** (`/settings`) — profile, account, and past sessions. `app/settings/page.tsx`
- **Collection** (`/collections/[goal]`) — one goal or area tag as a staged program. `app/collections/[goal]/page.tsx`
- **Sign in** (`/sign-in`) — sign-in screen. `app/sign-in/[[...sign-in]]/page.tsx`
- **Sign up** (`/sign-up`) — sign-up screen. `app/sign-up/[[...sign-up]]/page.tsx`
- **Onboarding** (`/onboarding`) — create a gym (name and slug). `app/onboarding/page.tsx`
- **Dashboard** (`/dashboard`) — trainer home, or the prompt to create or join a gym. `app/dashboard/page.tsx`
- **Clients** (`/dashboard/clients`) — list and add the gym's clients. `app/dashboard/clients/page.tsx`
- **Client** (`/dashboard/clients/[clientId]`) — one client's profile, progress, and portal link. `app/dashboard/clients/[clientId]/page.tsx`
- **Embed** (`/dashboard/embed`) — copy-paste snippets for putting the gym on a site. `app/dashboard/embed/page.tsx`
- **Gym equipment** (`/dashboard/equipment`) — equipment this gym has turned on. `app/dashboard/equipment/page.tsx`
- **Gym exercises** (`/dashboard/exercises`) — this gym's custom exercises and local names. `app/dashboard/exercises/page.tsx`
- **Trainers** (`/dashboard/trainers`) — invite and manage the gym's trainers. `app/dashboard/trainers/page.tsx`
- **Saved workouts** (`/dashboard/workouts`) — the gym's saved workouts and engagement counts. `app/dashboard/workouts/page.tsx`
- **Saved workout** (`/dashboard/workouts/[id]`) — run, share, print, or embed one saved workout. `app/dashboard/workouts/[id]/page.tsx`
- **Admin exercises** (`/admin/exercises`) — shared-library and per-gym exercise lifecycle. `app/admin/exercises/page.tsx`
- **Admin taxonomy** (`/admin/taxonomy`) — shared muscle-group and tag lifecycle. `app/admin/taxonomy/page.tsx`
- **Admin equipment** (`/admin/equipment`) — approve, reject, or merge equipment proposals. `app/admin/equipment/page.tsx`
- **Gym home** (`/g/[slug]`) — a gym's public front door and today's workout. `app/g/[slug]/page.tsx`
- **Gym build** (`/g/[slug]/build`) — generate or pick a workout from that gym's library. `app/g/[slug]/build/page.tsx`
- **Gym library** (`/g/[slug]/exercises`) — that gym's library, including custom moves and renames. `app/g/[slug]/exercises/page.tsx`
- **Branding** (`/g/[slug]/branding`) — edit the gym's name, logo, accent, and site. `app/g/[slug]/branding/page.tsx`
- **Poster** (`/g/[slug]/poster`) — print-only poster for the gym. `app/g/[slug]/poster/page.tsx`
- **Share** (`/s/[token]`) — public workout page opened from a trainer's link. `app/s/[token]/page.tsx`
- **Portal** (`/portal/[token]`) — public progress page opened from a trainer's link. `app/portal/[token]/page.tsx`
- **Robots** (`/robots.txt`) — crawl rules for public pages. `app/robots.ts`
- **Sitemap** (`/sitemap.xml`) — every public page, from the list in `lib/ai-pages.ts`. `app/sitemap.ts`
- **Markdown pages** (`/<page>.md`) — plain copy of each public page for AI tools; the home page is `/index.md`. `lib/ai-pages.ts`, `app/md/[...path]/route.ts`, Link headers in `lib/ai-links.mjs`
- **Manifest** (`/manifest.webmanifest`) — installable app manifest. `app/manifest.ts`
- **Icon** (`/icon`) — browser icon. `app/icon.tsx`
- **Apple icon** (`/apple-icon`) — home-screen icon. `app/apple-icon.tsx`
- **Page titles and share cards** — title, description, canonical and structured data for public pages. `lib/page-meta.ts`
- **llms.txt** (`/llms.txt`) — index of the public pages' Markdown copies. `app/llms.txt/route.ts`

## Controls / forms

- **Builder controls** — length, focus, intensity, style, and equipment for a generated workout. `components/workout/BuilderControls.tsx`
- **Tenant builder controls** — the same builder controls, stored in the gym build URL. `components/workout/TenantBuilderControls.tsx`
- **Workout style control** — pick how a workout runs, including minute caps. `components/workout/WorkoutStyleControl.tsx`
- **Workout style row** — style summary row and sheet for a host without its own sheet. `components/workout/WorkoutStyleRow.tsx`
- **Focus picker** — pillar, then muscle or area. `components/workout/FocusPicker.tsx`
- **Muscle drill-down** — parent tile selects the area and reveals children. `components/workout/MuscleDrillDown.tsx`
- **Length dial** — minute stepper. `components/home/LengthDial.tsx`
- **Exercise facet filters** — shared search and tag, muscle, and equipment chips. `components/workout/ExerciseFacetFilters.tsx`
- **Exercise filter picker** — multi-select add grid on those filters. `components/workout/ExerciseFilterPicker.tsx`
- **Exercise picker** — add one exercise, with the same filters and a detail preview. `components/workout/ExercisePicker.tsx`
- **Term picker** — search a vocabulary and add a term only when nothing matches. `components/dashboard/TermPicker.tsx`
- **Chip input** — removable pills plus an add field. `components/dashboard/ChipInput.tsx`
- **Scope select** — shared library, or one gym. `components/admin/ScopeSelect.tsx`
- **Parent select** — which region a muscle group belongs to. `components/admin/ParentSelect.tsx`
- **Set log row** — enter one set. `components/workout/SetLogRow.tsx`
- **Checklist item** — one Daily 5 row. `components/daily5/ChecklistItem.tsx`
- **Add to routine sheet** — add one move to a routine, or start a routine with it. `components/workout/AddToRoutineSheet.tsx`
- **Save circuit box** — name a workout and store it on the gym. `components/workout/SaveCircuitBox.tsx`
- **Share workout button** — mint a share link from the workout on screen. `components/workout/ShareWorkoutButton.tsx`
- **Create share from workout** — mint a share link from a saved workout. `components/workout/CreateShareFromWorkout.tsx`
- **Start sheet** — start, print, or share the home workout. `components/workout/StartSheet.tsx`
- **Custom workout builder** — search the gym library, order moves, then share or save. `components/workout/CustomWorkoutBuilder.tsx`
- **Rest timer** — countdown after a logged set. `components/workout/RestTimer.tsx`

## API endpoints

- **GET /api/me** — whether the caller may see the admin shortcut. `app/api/me/route.ts`
- **GET, POST /api/mobility** — read or save Daily 5 completion and streak. `app/api/mobility/route.ts`
- **POST /api/onboarding** — create a gym for the signed-in trainer. `app/api/onboarding/route.ts`
- **GET /api/overload/[exerciseId]** — recent max load for one exercise. `app/api/overload/[exerciseId]/route.ts`
- **GET /api/exercises/[exerciseId]/last** — last working set, used to pre-fill the next one. `app/api/exercises/[exerciseId]/last/route.ts`
- **POST /api/log** — save one set and open a session on the first set. `app/api/log/route.ts`
- **DELETE /api/log/[entryId]** — undo one logged set. `app/api/log/[entryId]/route.ts`
- **GET /api/workouts** — this device's recent sessions. `app/api/workouts/route.ts`
- **POST /api/workouts/finish** — mark a session finished. `app/api/workouts/finish/route.ts`
- **GET, POST, DELETE /api/routines** — list, create, or clear this device's routines. `app/api/routines/route.ts`
- **GET, PATCH, DELETE /api/routines/[routineId]** — read, update flags, or delete one routine. `app/api/routines/[routineId]/route.ts`
- **PUT /api/routines/[routineId]/exercises** — replace a routine's ordered exercises. `app/api/routines/[routineId]/exercises/route.ts`
- **GET /api/routines/[routineId]/engagement** — import and completion counts for one routine. `app/api/routines/[routineId]/engagement/route.ts`
- **POST /api/share** — create a share link for a signed-in trainer. `app/api/share/route.ts`
- **GET /api/taxonomy/regions** — muscle-group tree for builder region tiles. `app/api/taxonomy/regions/route.ts`
- **GET /api/brand-scrape** — best-effort name, logo, and accent from a site URL. `app/api/brand-scrape/route.ts`
- **GET, POST /api/syncrofit/events** — health check, and inbound import or completion events. `app/api/syncrofit/events/route.ts`
- **GET /api/syncrofit/engagement** — import and completion counts keyed by circuit. `app/api/syncrofit/engagement/route.ts`
- **GET, PATCH /api/admin/exercises** — list or moderate exercises across scopes. `app/api/admin/exercises/route.ts`
- **GET, PATCH /api/admin/taxonomy** — list or moderate the shared vocabulary. `app/api/admin/taxonomy/route.ts`
- **GET, PATCH /api/admin/equipment** — list or moderate the shared equipment catalog. `app/api/admin/equipment/route.ts`
- **GET, PATCH /api/tenants/[slug]** — read or update one gym's branding. `app/api/tenants/[slug]/route.ts`
- **GET /api/tenant/me** — the caller's own gym name and branding, or null. `app/api/tenant/me/route.ts`
- **GET, POST, DELETE /api/tenant/taxonomy** — terms this gym may use. `app/api/tenant/taxonomy/route.ts`
- **GET, POST, PATCH, DELETE /api/tenant/workouts** — the gym's saved workouts. `app/api/tenant/workouts/route.ts`
- **GET, PUT, DELETE /api/tenant/aliases** — this gym's local exercise names. `app/api/tenant/aliases/route.ts`
- **GET, POST, DELETE /api/tenant/clients** — list, add, or remove clients. `app/api/tenant/clients/route.ts`
- **GET /api/tenant/clients/[clientId]** — one client. `app/api/tenant/clients/[clientId]/route.ts`
- **PUT /api/tenant/clients/[clientId]/profile** — save that client's profile fields. `app/api/tenant/clients/[clientId]/profile/route.ts`
- **GET, POST /api/tenant/clients/[clientId]/metrics** — list or record that client's readings. `app/api/tenant/clients/[clientId]/metrics/route.ts`
- **POST, DELETE /api/tenant/clients/[clientId]/portal-link** — issue or revoke the public progress link. `app/api/tenant/clients/[clientId]/portal-link/route.ts`
- **GET, POST, PUT, DELETE /api/tenant/equipment** — list, propose, or toggle this gym's equipment. `app/api/tenant/equipment/route.ts`
- **GET, POST, PATCH, DELETE /api/tenant/exercises** — this gym's custom exercises. `app/api/tenant/exercises/route.ts`

## Scripts / jobs

- **Sync exercises** — copy the checked-in exercise list into the database. `scripts/sync-exercises-to-db.ts`
- **Migrate** (`npm run migrate`) — apply pending SQL files in order. `scripts/run-migrations.mjs`
- **Backup** (`npm run backup`) — export tables to a gzipped JSON dump. `scripts/backup-db.mjs`
- **Restore** (`npm run restore`) — load a backup dump into the database selected for restore. `scripts/restore-db.mjs`
- **Mobile audit** (`npm run audit:mobile`) — measure a URL for load, tap targets, and contrast. `scripts/audit-mobile.mjs`
- **Viewport measure** (`npm run measure:viewport`) — report horizontal overflow at a phone width. `scripts/measure-viewport.mjs`
- **Sync SyncroFit contract** (`npm run sync:syncrofit`) — refresh the vendored integration contract. `scripts/sync-syncrofit-contract.mjs`
- **Check SyncroFit contract** (`npm run check:syncrofit`) — report drift against the vendored contract. `scripts/check-syncrofit-contract.mjs`
- **Ship step** (`npm run ship:step`) — one step of the release workflow. `scripts/release/ship-step.ts`
- **Build release** — merge a given branch list, in order, into a new worktree. `scripts/release/build-release.sh`
- **Ship workflow** — manual release workflow. `.github/workflows/ship.yml`

## Shared components

- **Copy field** — read-only value with a copy button. `components/CopyField.tsx`
- **Print button** — trigger print. `components/PrintButton.tsx`
- **Lifecycle row** — one admin list row, actions behind a disclosure. `components/admin/LifecycleRow.tsx`
- **Sparkline** — small SVG trend line. `components/charts/Sparkline.tsx`
- **Overload sparkline** — last value, trend, and sparkline for one exercise. `components/workout/OverloadSparkline.tsx`
- **Streak badge** — streak count. `components/daily5/StreakBadge.tsx`
- **Builder preview** — static preview of the builder that links into setup. `components/home/BuilderPreview.tsx`
- **Consumer marketing** — consumer sales sections. `components/home/ConsumerMarketing.tsx`
- **Utility strip** — secondary links on consumer screens. `components/home/UtilityStrip.tsx`
- **Bottom nav** — consumer tab bar. `components/layout/BottomNav.tsx`
- **Tenant nav** — gym tab bar. `components/layout/TenantNav.tsx`
- **Reveal** — scroll reveal for long marketing pages. `components/marketing/Reveal.tsx`
- **Exercise browse list** — search and equipment-grouped exercise rows. `components/workout/ExerciseBrowseList.tsx`
- **Exercise card** — one exercise inside a live session. `components/workout/ExerciseCard.tsx`
- **Exercise detail sheet** — preview sheet for an exercise. `components/workout/ExerciseDetailSheet.tsx`
- **Exercise row** — one exercise in a list. `components/workout/ExerciseRow.tsx`
- **Exercise thumb** — equipment illustration or photo. `components/workout/ExerciseThumb.tsx`
- **Info legend** — tap-to-read legend for logger fields. `components/workout/InfoLegend.tsx`
- **SyncroFit button** — open a workout in SyncroFit, and say so when the app does not open. `components/workout/SyncroFitButton.tsx`
- **Workout session** — the live logging screen. `components/workout/WorkoutSession.tsx`
- **Today suggestion** — the gym home's generated workout, including swaps. `components/workout/TodaySuggestion.tsx`

## Config / integrations

- **Clerk** — sign-in and the route gate for dashboard, onboarding, admin, and gym branding. `middleware.ts`
- **Neon Postgres** — database client. `lib/db.ts`
- **Database URL** — connection string placeholder. `.env.local.example`
- **SQL migrations** — ordered schema files and the baseline schema. `supabase/migrations/`
- **SyncroFit contract** — vendored integration contract. `contracts/syncrofit.json`
- **SyncroFit links** — deep-link and event helpers. `lib/syncrofit.ts`
- **Site URL** — canonical public origin. `lib/site.ts`
- **Tailwind** — design tokens mapped to utility names. `tailwind.config.ts`
- **Global CSS** — token values. `app/globals.css`
- **PostCSS** — Tailwind pipeline. `postcss.config.mjs`
- **Next.js** — framework config. `next.config.mjs`
- **Dependency override** — pins the PostCSS that Next.js bundles to a patched version. Remove with the Next.js major upgrade. `package.json`
- **TypeScript** — compiler config. `tsconfig.json`
- **Vitest** — test runner config. `vitest.config.ts`
- **ESLint** — lint config. `.eslintrc.json`
