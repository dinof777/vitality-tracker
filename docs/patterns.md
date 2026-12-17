> DRAFT — for the owner to correct

# Patterns

One approved way for each common piece. Extend the reference file. Do not add a second implementation.

## Approved way

- **Generate a workout** — `lib/workout-generator.ts`
- **Consumer builder controls** — `components/workout/BuilderControls.tsx` (home). Focus drill: `components/workout/FocusPicker.tsx` on `components/workout/MuscleDrillDown.tsx` (also `app/setup/page.tsx`)
- **Gym builder controls** — `components/workout/TenantBuilderControls.tsx` (wraps BuilderControls; the URL is the source of truth)
- **Workout style** — `components/workout/WorkoutStyleControl.tsx`
- **Browse an exercise library** — `components/workout/ExerciseBrowseList.tsx` (used by `app/exercises/page.tsx` and `app/admin/exercises/page.tsx`)
- **Exercise row** — `components/workout/ExerciseRow.tsx`
- **Filter exercises** — `components/workout/ExerciseFacetFilters.tsx`. Multi-add grid: `ExerciseFilterPicker.tsx`. Add one: `ExercisePicker.tsx`
- **Exercise detail** — `components/workout/ExerciseDetailSheet.tsx`
- **Log a session** — `components/workout/WorkoutSession.tsx`, `ExerciseCard.tsx`, `SetLogRow.tsx`. Route: `app/workout/[workoutId]/page.tsx` (`/log` only redirects there)
- **Device routines** — `lib/routines.ts`, `app/api/routines/route.ts`
- **Gym saved workouts** — `app/api/tenant/workouts/route.ts`
- **Share link** — create with `app/api/share/route.ts`; public page `app/s/[token]/page.tsx`
- **Hand off to SyncroFit** — `lib/syncrofit.ts`, `components/workout/SyncroFitButton.tsx`. Vendored contract: `contracts/syncrofit.json`
- **Sparkline** — `components/charts/Sparkline.tsx`. Session history wrapper: `components/workout/OverloadSparkline.tsx`
- **Vocabulary field** — `components/dashboard/TermPicker.tsx` through `app/api/tenant/taxonomy/route.ts`
- **Where a term lives** — `components/admin/ScopeSelect.tsx`. Region parent: `components/admin/ParentSelect.tsx`
- **Admin list row** — `components/admin/LifecycleRow.tsx`
- **Sign-in gate** — `middleware.ts` (Clerk). Admin shortcut flag: `app/api/me/route.ts`. Caller's gym: `app/api/tenant/me/route.ts`
- **Database** — `lib/db.ts`. Schema: `supabase/migrations/`, applied by `scripts/run-migrations.mjs`
- **Public origin** — `lib/site.ts` (sitemap, robots, manifest, `/llms.txt`)
- **Marketing reveal** — `components/marketing/Reveal.tsx`
- **Navigation** — consumer `components/layout/BottomNav.tsx`; gym `components/layout/TenantNav.tsx`

## Duplicates to consolidate

- **Mint a share link.** `components/workout/ShareWorkoutButton.tsx`, `components/workout/CreateShareFromWorkout.tsx`, and `components/workout/StartSheet.tsx` each POST `/api/share` and can assign a client. Keep the API; use one control.
- **Pick-your-own builder.** `app/build/page.tsx` (saves a device routine) and `components/workout/CustomWorkoutBuilder.tsx` (gym library, then share or save) both search, filter, order, and save, with separate shells.
- **Named workout libraries.** Device routines (`app/api/routines/route.ts`, `app/routines/page.tsx`) and gym circuits (`app/api/tenant/workouts/route.ts`, `app/dashboard/workouts/page.tsx`).
- **Exercise catalog screens.** `app/exercises/page.tsx` and `app/admin/exercises/page.tsx` use `ExerciseBrowseList`. `app/g/[slug]/exercises/page.tsx` and `app/collections/[goal]/page.tsx` hand-roll rows on `ExerciseThumb`. `app/dashboard/exercises/page.tsx` is a third editor (`app/api/tenant/exercises/route.ts` vs `app/api/admin/exercises/route.ts`).
- **Equipment screens.** `app/dashboard/equipment/page.tsx` (`app/api/tenant/equipment/route.ts`) and `app/admin/equipment/page.tsx` (`app/api/admin/equipment/route.ts`).
- **QR markup.** `QRCode.toString` is inlined in `app/s/[token]/page.tsx`, `app/dashboard/clients/[clientId]/page.tsx`, `app/dashboard/embed/page.tsx`, `app/dashboard/workouts/[id]/page.tsx`, `app/g/[slug]/build/page.tsx`, `app/g/[slug]/poster/page.tsx`, and `components/workout/StartSheet.tsx`.
- **Style-row chrome.** `components/workout/WorkoutStyleRow.tsx` rebuilds the summary row and sheet that `BuilderControls.tsx` already wraps around `WorkoutStyleControl`.
- **Phone-audit harness.** `scripts/audit-mobile.mjs` copies the headless Chrome launch path from `scripts/measure-viewport.mjs`.
- **npm script keys.** `package.json` declares `backup` and `restore` twice.
