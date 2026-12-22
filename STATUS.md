# Live Elevated (vitality-tracker) — Status Board

**Last reconciled:** 2026-08-29

This repo is **Live Elevated** — a phone-first workout app, live to the public at
<https://www.liveelevated.fit>. It is really two products sharing one codebase:

1. **The training app** — anyone can open it, no account, no login. It builds you a workout from
   a 291-exercise illustrated library, logs your sets, plans your week, and hands the workout to
   the SyncroFit interval-timer app.
2. **Live Elevated Pro** — a white-label version. A gym or personal trainer signs up, gets a
   branded copy of the app at its own web address (`/g/<gym-name>`), and can share workouts and a
   private progress page with individual clients.

It is a Next.js site hosted on Vercel, deployed from the `main` branch of the private GitHub repo
`dinof777/vitality-tracker`, with its data in a Neon Postgres database.

This board is the record of what is in flight and what is waiting on Dino. It is not a changelog.
Every claim below was checked against the real thing on 2026-08-29 — a command that ran and its
exit code, a file read on disk, or the live website answering a request. **Where something could
not be checked, the entry says so instead of guessing.** Production settings and passwords were
deliberately not inspected; everything about the live site here comes from what the public side of
it says out loud.

**Read this first, because it frames everything else: nothing here is abandoned half-finished.**
The repo sat quiet from 2026-07-26 until today, when two loose ends closed: the AI-crawler index
now advertises only the gym that is actually live, and the type-checker is green for the first
time. There is **no work sitting on this laptop that does not also exist on GitHub**, the tests
all pass, the site builds, and the last two things that shipped — the bot-traffic caching fix and
today's index fix — were both confirmed working on the live site, not just in code. What follows
is the real, short list of loose ends.

---

## Blocked — on Dino

| # | Item | The decision |
|---|---|---|
| 1 | [BLOCKER] [since 2026-08-29] **The trainer side of the business is running on a "test/development" login system, not a real one.** Verified from the public page source alone: the live sign-in page at `https://www.liveelevated.fit/sign-in` loads its login service from `clerk.accounts.dev` using a key that begins `pk_test`. Those are the **development** credentials the login provider (Clerk) hands out for building — not the production ones. Two consequences confirmed today. (a) A development instance is capped at a small number of accounts and its sign-in pages can carry a development banner, so it is not something you can put real paying gyms on. (b) A visitor who goes to the trainer dashboard at `/dashboard` while logged out gets a plain **404 "page not found"** instead of being asked to log in — the response headers show the login service itself causing this (`x-clerk-auth-reason: protect-rewrite, dev-browser-missing`). So a trainer who bookmarks their dashboard and comes back the next day is told the page does not exist. | **Decide whether Live Elevated Pro is a real product you intend to sell.** If yes: create the production login instance and put its keys into the Vercel project settings — only Dino can do that, it is a password-type setting — and then re-check that logged-out `/dashboard` sends people to the login page instead of a 404. If no, and Pro is still a demo: say so, and the `/pro` sales page with its pricing section should come down or be marked "early access" so nobody signs up for something that cannot take them. **Note on limits:** whether the production keys already exist and simply are not wired up is **UNVERIFIED** — checking that means reading production settings, which was ruled out of scope for this board. |
| 2 | [MAJOR] [since 2026-08-29] **The trainee progress portal — the last feature built — has never been opened by a real person on the live site.** Shipped 2026-07-25 (`774d1c1`, plus a fix pass `8cf46ef`). It is the private link a trainer sends a client so the client can see their own weight, BMI, heart-rate-variability and workout count. It is code-complete, it has automated tests covering the data-loading half, and the designer (Ivy) reviewed screenshots of it before it shipped. What has **not** happened is anyone generating a real link on the live site and opening it as a client would. Verified from the public side today: `/portal/<made-up-token>` correctly returns 404, which proves the page exists and rejects bad links — it proves nothing about whether a *good* link works. A private link cannot be tested from outside without a trainer login. | **Dino (or any trainer account) needs to do this once: open a client in the dashboard, create a portal link, and open it on a phone.** Five minutes. Until that happens this feature is "built" but not "known to work," and it is the one that puts a client's body-measurement data on a public web address, so it is the worst one to find out about later. If the portal is on hold as a product idea, say that instead and it moves to Queued. |
| 3 | [MINOR] [since 2026-08-29] **Three product questions were asked in writing when the portal was designed and never answered.** They sit in the design brief (`.design/trainee-portal/DESIGN_BRIEF.md`, section 7), addressed to Dino by name. Verified they are still unanswered — nothing in the repo or the commit history records a decision. (a) When a client has no goal weight set, should the portal quietly leave the goal off, or should the trainer be nudged to set one before the link goes out? (b) Should the portal say "3 kg to go," or just show the numbers? The warmer wording cannot be built yet, because the database does not record whether a client is trying to *lose* or *gain* — adding that is a real change, not a wording tweak. (c) The 🔥 emoji next to the workout count — keep or cut? | **Answer (a), (b) and (c).** They are one-line answers each; only (b) implies any build work, and only if the answer is "yes, the warmer wording." The designer shipped the safe default for all three, so nothing is broken — but they were flagged as real questions, not rhetorical ones, and they will otherwise be rediscovered from scratch in six months. |

---

## Found while adding the AI-readable pages (2026-12-22), not fixed

| # | Item | What to do |
|---|---|---|
| A2 | [MAJOR] `/pro` and `/onboarding` name `liveelevatedpro.app/g/yourgym` as a gym's address. That domain is not attached to the Vercel project; gyms live at `liveelevated.fit/g/<slug>`. The Markdown copy of `/pro` leaves those lines out. | Correct the address in `lib/marketing-copy.ts` and `app/onboarding/page.tsx`. |
| A3 | [MINOR] 2026-12-22: the dependency alerts are cleared by the Next.js 16 upgrade. Two follow-ups it leaves: `middleware.ts` uses a file name Next.js 16 calls deprecated, and the lint rule `react-hooks/set-state-in-effect` is off. | Move to `proxy.ts` after checking the bot guard on the Node runtime; rework the effects and turn the rule on. |
| A4 | [MINOR] The server HTML of `/`, `/plan` and `/build` has no heading or text: they render in the browser only, so a crawler that runs no scripts sees an empty page. | Render the marketing view of `/` on the server. |

---

## In flight — owner named

### [2026-10-10] Per-visitor data separation — built, awaiting merge AND a database change

[MAJOR] Until this merges, **every visitor to the training app writes into one shared pile**: the
history list shows strangers' sessions, the progressive-overload sparkline blends everyone's
weights into one line, two people on the same day overwrite each other's Daily 5, and
`DELETE /api/routines` — unauthenticated, no body — wipes the weekly plan for every user on the
site. Those four tables (`routines`, `workouts`, `log_entries`, `mobility_logs`) were designed for
one person and the app went public without an owner column ever being added. Full audit and the
reasoning behind the fix: `SECURITY.md` §4.

Dino chose **anonymous per-device identity** on MC card `99e9dadb` (2026-10-08), keeping the
no-account promise. Branch `mc-task-99e9dadb`. `device_id` on all four tables, a uuid held in an
httpOnly `vt_device` cookie, minted server-side on a browser's first write; `lib/device.ts` is the
only reader. All ten consumer API routes filter on it and fail closed — no cookie means no rows,
not all rows. `tsc`, `next lint` and the full suite (40 files / 470 tests, 21 of them new) green.
Not run against the live database or the deployed site.

**Two ordering constraints, both real:**

1. **The migration must be applied before or with the code**, not after. The new queries reference
   a `device_id` column the production database does not have yet — deploy the code alone and
   every one of those ten routes returns a 500. The step is
   `cd /Users/dinoflora/dev/vitality-tracker && npm run migrate` (safe to re-run; skips what is
   already applied), and it must run after the branch is merged, since `0014_device_identity.sql`
   exists only on the branch. Same hand-applied process as item 8 in Queued.
2. **Existing history disappears from the app.** Pre-0014 rows keep `device_id = NULL` and are
   matched by nothing. They are the old shared pile — Dino's own training mixed with strangers',
   with no column that can separate them — so they are orphaned rather than handed to anyone.
   **Nothing is deleted;** the rows stay in the table and a later card could adopt a date range if
   Dino wants his own history back. This is the deliberate trade and it is Dino's to reverse.

Merge is **Dino's** (the Deployments page button). Owner of the code: **Nolan**.

---

Otherwise **nothing**. No other specialist is working in this repo right now, and nothing else is
part-built.

Verified rather than assumed:

- `git status --short` showed **no changes of Dino's at all** — nothing modified, nothing
  half-saved, before and after this reconcile. (Four untracked files exist, all created by
  sessions photographing the live site: `capture.mjs`, `probe-overflow.mjs`, `fleet-design.png`,
  `fleet-design-mobile.png`. They are throwaway and were deliberately not committed.)
- **There is no work on this laptop that exists nowhere else.** `git log --branches --not
  --remotes` returned **nothing at all** — every commit on every local branch is also on GitHub.
  This is the check that matters after a disk failure, and it comes back clean.
- Three branches exist: `main`, `fix/llmstxt-tenant-directory-and-tsc-target` (today's shipped
  work, pushed, and already merged into `origin/main` — it is at the same commit, `81935d3`), and
  `phase-0-multitenant`. The last looks
  unpushed at a glance — Git reports it "ahead 1" — but that is misleading: its one extra commit
  (`7eedcaf`, 2026-06-08) is **already on `main`** and already on GitHub. Verified with
  `git branch --contains`. Nothing is at risk; the branch is simply stale, 122 commits behind.
- Last commit landed **2026-08-29** (`81935d3`, today) — the llms.txt/tsc fix in Settled. Before
  that the repo had been quiet since 2026-07-26.

---

## Queued — not started

### Work this repo owes someone else (inbound NEEDs)

**None.** Verified by reading every file in `~/dev/_needs/`: there is no `NEED-*-to-vitality-tracker-*`
document. This repo currently owes nothing to any other project.

One thing worth knowing, in the other direction: this app *shares* a file with the SyncroFit repo
(the agreed format for handing a workout to the timer app). Under the cross-repo rules, changing it
from this side has to go through a NEED. Verified today that the two are **in agreement** —
`npm run check:syncrofit` reports "In sync with the hosted contract (v2)."

### Findings from this reconcile

| # | Item |
|---|---|
| 1 | [MINOR] [since 2026-08-29] **`README.md` is still the untouched Create-Next-App boilerplate.** Verified by reading it — generic "run npm run dev" instructions, a link to the Next.js tutorial, and nothing whatsoever about Live Elevated. Anyone opening this repo cold learns nothing. Notable because the two *good* documents are already here and are genuinely detailed (`SITE.md` maps every page and database table, `DESIGN.md` is a 40KB design system) — it is only the front door that is empty. Owner: **Wren** (docs/DX). |
| 2 | [MINOR] [since 2026-08-29] **`SITE.md` has drifted from reality in two places.** (a) It says the exercise library holds **227** exercises; the live site's own auto-generated index says **291**, and that number is computed from the actual library file, so 291 is the truth and `SITE.md` is 64 behind. (b) It says the address `liveelevated.fit` is "pending DNS" — verified today that it is fully live, and `liveelevated.fit` correctly forwards to `www.liveelevated.fit`, both HTTP 200. Owner: **Wren**. |
| 3 | [MINOR] [since 2026-08-29] **A design decision document still says "not yet implemented" — it was implemented a month ago.** `.design/g-slug-caching/DECISION.md` carries the status line *"Approved recommendation — build-ready. Not yet implemented."* Verified false: it shipped across four commits on 25–26 July and is confirmed working in production today (see Settled). Anyone reading that folder cold would conclude a month of work is still outstanding. Owner: **Wren** to correct the status line; the decision itself was **Elena's**. |
| 4 | [MINOR] [since 2026-08-29] **One known security shortcut is written down in the code and never closed.** In `app/api/brand-scrape/route.ts` — the feature where a trainer pastes their own website address and the app pulls their logo and colours out of it — there is a guard stopping that from being pointed at private internal addresses. The comment above it says a fully hardened version would also pin the address it resolves to, and marks that as a TODO. This is the **only** TODO/FIXME/HACK comment in the entire codebase (verified by searching every source folder). Real but narrow: it requires a trainer account to reach. Owner: **Nolan** (TypeScript/Node backend). |
| 5 | [MINOR] [since 2026-08-29] **A known bot-cost risk was deliberately left open and nobody is watching it.** The July caching work closed the expensive hole (bots hammering one real gym page with junk web addresses). The design document flags a smaller, still-open one: a bot inventing gym names that don't exist (`/g/asdf1`, `/g/asdf2`, …) still costs one server call per new fake name. Verified live that a made-up name returns 404 as expected. The document's own instruction was *"watch it in the post-ship metrics"* — no evidence anyone has, because checking Vercel usage figures needs an account login, which is **UNVERIFIED from here**. Owner: **Cal** (infrastructure) to look at the Vercel usage page once. |
| 6 | [MINOR] [since 2026-08-29] **Every branded gym page shows the platform's name in the browser tab, not the gym's.** Verified live: the page source for `/g/ironforge` — a real, working, branded gym page that correctly says "Iron Forge" all over it — sets the browser tab title to `Live Elevated`. On a white-label product, whose entire promise is "your gym, your branding," the browser tab is a visible leak of the platform name. Small fix, real product point. Owner: **Ivy** (design call on the wording) and **Kevin** (build). **[2026-08-29] Built and verified, awaiting merge — NOT yet live.** Branch `fix/branded-gym-page-titles`, pushed to origin. All five `/g/<slug>` surfaces now export `generateMetadata` reading `lib/tenant-metadata.ts`, which derives the gym's name from `fetchTenantBySlug` with the shared `lib/tenant-directory.ts` as fallback — no second gym list. Title is the gym's name alone (`Iron Forge`, `Iron Forge — Exercise library`), no platform suffix; description, `og:title`, `og:site_name` and the Twitter tags were leaking the platform name too and were fixed in the same pass. 8 new tests, proven to fail against the pre-fix code; `tsc`, lint, build and the full suite (38 files / 449 tests) all green. Full write-up: `docs/FIX_GYM_PAGE_TITLES.md`. **The live site still serves `<title>Live Elevated</title>` until this is merged to `main`** — merge is **Cal's**. |
| 10 | [MINOR] [since 2026-08-29] **A phone touch target on the branded gym page is 17px tall.** Measured at a true 390px viewport: the "What happens when I tap this?" disclosure link under the SyncroFit button has a 17px hit box, against the ~44px minimum for a thumb. Every other control on the page measures 35–56px and is fine. Found while disproving finding #10 below; recorded rather than fixed, because it is a separate question from that one. Reproduce with `cd /Users/dinoflora/dev/vitality-tracker && npm run measure:viewport -- https://www.liveelevated.fit/g/ironforge 390 844`. Owner: **Ivy** (is the link the right control at all) then **Kevin** (build). |
| 7 | [MINOR] [since 2026-08-29] **The stale branch `phase-0-multitenant` can be deleted.** 122 commits behind `main`, last touched 2026-06-08, and its only distinct commit is already merged into `main` and on GitHub (verified — nothing would be lost). It exists only as clutter that makes the branch list look like there is unfinished work. Owner: **Cal**. Confirm with Dino before deleting, per the standing rule that branch deletion is never done unasked. |
| 8 | [MINOR] [since 2026-08-29] **Whether the live database has had the latest structural change applied is unverified.** Database changes in this project are applied **by hand** — they do not happen automatically when the site deploys. The repo holds 13 numbered change files, the newest being `0013`, which added the client-profile and body-measurement tables the trainee portal depends on. Whether the live database has actually had `0013` applied **cannot be checked from here** — it needs the database password, which this board deliberately did not touch. Strong circumstantial evidence that it has: the trainee-profile features that need those tables were built and shipped on top of them. Confirming it is one command Dino can run from the repo folder: `cd /Users/dinoflora/dev/vitality-tracker && npm run migrate` — it is safe to re-run and skips anything already applied. |
| 11 | [MINOR] [since 2026-10-08] **The progressive-overload sparkline cannot show AMRAP progress, because it plots weight only.** Found while writing the AMRAP toggle's behaviour contract (card `cfc842fc`, branch `mc-task-cfc842fc`). `/api/overload/[exerciseId]` is `max(weight)` grouped by day. That is *safe* for mixed set types — AMRAP, drop and 1.5-rep sets are all performed at or below the day's working weight, so none can inflate a day's maximum, and the chart needs no `set_type` filter. But AMRAP progress **is** more reps at the same weight, which a weight-only chart cannot represent: an AMRAP-only session reads as a flat line even when the trainee added five reps. Recorded, not fixed — adding a reps dimension is a new feature and a product decision (second series? reps-at-max-weight? estimated 1RM?), not a defect in the current chart. Related and separate: `OverloadSparkline` substitutes `SAMPLE_HISTORY` whenever live history has fewer than 2 points, so a trainee with one real set sees invented data — deliberate per that file's own comment, but it means the chart is not evidence until the third session. Owner: **Ivy** (what the chart should say) then **Kevin** (build). |
| 16 | [MAJOR] [since 2026-10-08] **The bottom tab bar shrinks to about 30px tall on a notched iPhone — the one control that has to be thumb-hittable mid-set.** `components/layout/BottomNav.tsx` put the iPhone safe-area inset on the tab row itself (`h-16 pb-[env(safe-area-inset-bottom)]`). Padding is taken *out of* a fixed height, not added below it, so the ~34px home-indicator inset ate more than half of the 64px row — against `DESIGN.md` §5's 48px nav default and its "never below 44px" floor. It looks perfect in a desktop browser, where the inset is 0, which is why it survived review. **[2026-10-08] Fixed in code on branch `mc-task-2edbf238-…`, NOT verified and NOT merged** — the inset moved to the `<nav>`, so the bar extends below the row instead of eating it. Found by reading the code in a helper run that could not build, run or screenshot anything, so **nothing about this fix has been seen working**. Needs one look at `/` in iOS Simulator or on a real iPhone in standalone mode — the same sitting as the "verify PWA install and offline behaviour on real hardware" card. Write-up: `docs/LIGHTHOUSE_BASELINE.md` §4.1. Owner: **Kevin** to verify, then **Cal** to merge. |
| 17 | [MAJOR] [since 2026-10-08] **The installed app does not work offline at all — there is no service worker.** Verified by searching every source folder for `serviceWorker`, `sw.js`, `workbox` and `next-pwa`: no matches, and `next.config.mjs` is empty. The manifest itself (`app/manifest.ts`) is complete and correct, and **iOS Add to Home Screen is unaffected** — Safari does not need a service worker to install an app. What does not work is offline: opened in a dead-zone corner of a gym, the Home Screen app shows an error page rather than a cached one, while the project's stated objective is that it "works like a native app." Deliberately **not** fixed in the audit branch — a wrong cache strategy serves stale JavaScript to already-installed users and is genuinely hard to undo remotely, which makes it a feature decision rather than an audit fix, and it overlaps the sibling offline card. Owner: **Elena** for the caching strategy, then **Kevin** to build. |
| 18 | [MINOR] [since 2026-10-08] **The inactive bottom-nav labels fail the accessibility contrast standard, and the colour is the one `DESIGN.md` specifies.** `text-text-faint` (`#6b7280`) on `bg-surface/95` (`#1b1c20`) at 12px computes to **3.52:1**, where the standard (WCAG AA) wants 4.5:1 for text that small. Computed from the tokens in `app/globals.css`, not measured on the live site. **[corrected 2026-10-08]** this entry first said 3.83:1 and quoted `text-muted` at 7.25:1; re-running the WCAG formula against the real token values gives **3.52:1** and **6.71:1** — the gap is slightly worse than first reported, and the corrected `text-muted` figure agrees with `DESIGN.md:36`, which documents that pair as "≈ 6:1", while 7.25:1 matched nothing. This is not an implementation slip: `DESIGN.md` §7 names that exact colour for inactive tabs, and §3 lists `text-faint` for captions and placeholders without a contrast figure, while quoting passing ratios for the three other text tokens. So the token is behaving as written and the token is what is wrong at caption size. Left alone on purpose — `--text-faint` is used app-wide and re-picking it is a design-system call. Two candidates: lighten `--text-faint` until it clears 4.5:1 on `surface`, or keep it and use `text-text-muted` (6.71:1, passes) for the nav labels only. Owner: **Ivy**. **[2026-10-08 — now measured on the live site, and the example changed.]** Dino ran `scripts/audit-mobile.mjs` against `https://www.liveelevated.fit`; it confirms **3.52:1 to the digit**, so the computation above is sound, and it found a **second** failing combination the desk pass missed: `text-faint` on `background` at 12px = **3.84:1**, the marketing stat line in `components/home/ConsumerMarketing.tsx:115`. Two surfaces, seven-plus call sites — a global token problem, which makes it more Ivy's call, not less. **But the nav label itself was NOT among the two failures reported**, even though the script's dedupe key (`color|bg|px|bold`) makes 12px-on-surface a distinct entry it could not have collapsed, and `BottomNav` does render on `/`. Unresolved and deliberately not guessed at — `docs/LIGHTHOUSE_BASELINE.md` §6.3 has the full trace and a one-line DevTools Console check that settles whether the scan missed a failure or this entry's example is stale. |
| 19 | [MINOR] [since 2026-10-08] **Every icon in the PWA manifest is an SVG; no raster icon is declared, so Chrome installability is unconfirmed.** `app/manifest.ts` declares two icons and both are the same `/icon.svg` with `sizes: "any"` — one `purpose: any`, one `purpose: maskable`. **iOS Home Screen is not at risk:** Safari installs from `apple-touch-icon`, which exists as a real 180×180 PNG (`app/apple-icon.tsx`). The open question is Chrome/Android, whose install criteria want a decodable icon of at least 192px and whose support for SVG manifest icons has varied by version. **Deliberately not asserted as a failure and not fixed** — current Chrome behaviour is a browser fact, not a code fact, so it is settled in DevTools → Application → Manifest (which either reports an install-blocking icon error or does not), and the fix would be generating raster icons through `ImageResponse` the way `apple-icon.tsx` already does, which needs a build to verify. Missed on the first audit pass, which called the manifest "complete and correct"; found only after `scripts/audit-mobile.mjs` was changed to read the manifest instead of merely confirming it is linked. Write-up: `docs/LIGHTHOUSE_BASELINE.md` §4.4. Owner: **Kevin** to adjudicate in DevTools during the first real audit run, then fix or record as accepted. **[2026-10-08 — icon set now measured, Chrome's verdict still unobserved.]** Dino's live run reproduced the icon list exactly (two entries, both `/icon.svg`, `image/svg+xml`, `sizes: any`, one `any` + one `maskable`), so the vector-only set is a measured fact rather than a code reading. The DevTools → Application → Manifest check was a separate optional ask and was not reported back, so **whether Chrome refuses to install is still unknown** and this stays open. Still not fixed, for a narrower reason than before: the fix is two `ImageResponse` routes (192/512 PNG, the pattern `app/apple-icon.tsx` already proves) plus two manifest entries, and if a declared 192px PNG 404s then Chrome has a *broken* icon where it previously had a usable SVG — turning a maybe-failure into a certain one. Not a trade worth making from a run that can neither build nor open a browser. |
| 20 | [MAJOR] [since 2026-10-08] **The home page misses its load budget, and two-thirds of the miss is server time — so the obvious fix (trim the bundle) is the wrong one.** Measured on the live site: **FCP 3056ms** against this card's 2000ms budget, **LCP 4896ms** against 2500ms, CLS 0 (fine), ~612KB transferred — and **TTFB 2048ms**, which is 67% of the FCP figure. Only ~1008ms was spent between first byte and first paint, so payload work would be optimising the smaller third. Two code facts point before the render: `app/page.tsx` is `'use client'` with no server data dependency at all (no `await` on Supabase or Clerk in the server path), yet **every request to `/` still runs `clerkMiddleware`** — `middleware.ts`'s matcher excludes only `_next` and static file extensions, so an otherwise prerenderable page sits behind a function invocation. On a cold Fluid instance that is the one plausible source of ~2s. **The measurement that decides whether there is any work here at all: re-run the same command a second time within a minute, warm.** If TTFB drops to a few hundred ms, this was a cold start on a low-traffic site and nothing needs changing. If it stays near 2s, narrow the middleware matcher so public routes skip it. Deliberately not changed from a single cold sample — altering auth middleware on that evidence is the wrong order of operations. LCP's element was not identified (the script reports the metric, not the element); Lighthouse's own "Largest Contentful Paint element" audit or DevTools → Performance names it. Owner: **Nolan** (middleware matcher), with **Elena** on the prior question of whether Clerk belongs in front of public routes. Write-up: `docs/LIGHTHOUSE_BASELINE.md` §6.1. |
| 21 | [MINOR] [since 2026-10-10] **`lib/scoped-db.ts`'s table whitelist names three tables that have no `tenant_id` column.** `TENANT_TABLES` lists `routines`, `workouts` and `log_entries` alongside the genuinely tenant-owned tables, but those three have no `tenant_id` — the header comment describes it as Phase 1 work that never landed. Nothing calls the builders for them, so it is not a live leak; the first caller that does gets a SQL error, not quiet cross-gym data. Found while adding `device_id` to those tables (`SECURITY.md` §4), which makes the entry more clearly wrong rather than merely premature: as of `0014` they are owned by a device, not by a gym. Either drop the three names, or decide a routine belongs to a gym and add `tenant_id` on purpose — that is a product call, not a cleanup. Owner: **Elena** to decide which, then **Nolan**. |
| 9 | [MINOR] [since 2026-08-29] **The trainee portal has no written design review on file, unlike every other recent feature.** Four other features each have a `DESIGN_REVIEW.md` saved in `.design/`; the trainee-portal folder has only the brief. A review clearly *did* happen — the commit message for `8cf46ef` lists Ivy's findings and the fixes applied to them — but it lives only in a commit message, so the reasoning is not findable where anyone would look for it. Recorded so it is not mistaken for a skipped review. Owner: **Ivy**. |
| 12 | [MINOR] [since 2026-10-08] **SyncroFit tells us how many AMRAP rounds a user completed and we throw the number away.** The v2 contract puts a `result` object on `circuit.completed` (`mode`, `durationSeconds`, `amrapRounds`, `emomMinutesCompleted`). `SyncrofitEventInput` in `lib/syncrofit-events.ts` reads only the legacy top-level `durationSeconds`, so the whole `result` object survives solely inside the `raw` jsonb column and no query or engagement view can see it. This matters because we *do* send `mode=amrap` and `mode=emom` (verified in `lib/syncrofit.ts`), and rounds-completed is the single number that makes an AMRAP result meaningful — a completed AMRAP is currently indistinguishable from any other completion. Found while auditing write paths for card `bc9269dd`; recorded rather than fixed, because it needs a decision about which columns to add. Owner: **Nolan** (TypeScript backend), schema shape **Elena's**. |
| 13 | [MINOR] [since 2026-10-08] **`client_profiles.syncrofit_user_scoped_id` is read by the API and written by nothing.** It is surfaced to trainers by `app/api/tenant/clients/[clientId]/shared.ts`, typed in `lib/client-portal-db.ts`, and set by no insert or update anywhere in the repo — verified by grepping every source folder. Migration `0013` added it with the comment "fallback-join logic is a later fast-follow"; that follow-up was never built, so the column is permanently null and the trainer-facing field it feeds can never populate. Needs a product decision first — SyncroFit's `scopedId` is a per-partner hash specifically designed to prevent cross-app identity, so there may be no legitimate way to join it to a client without asking the user. Found while auditing write paths for card `bc9269dd`. Owner: **Elena** (is this joinable at all), then **Nolan**. |
| 14 | [MINOR] [since 2026-10-10] **Logged tempo disappears when the workout ends — tempo history cannot be reviewed.** Found on MC card `cb0f0c75` (tempo acceptance) and recorded rather than fixed, because it is a new read path and a visible UI change, which needs its own card and a screenshot from a preview. `GET /api/overload/[exerciseId]` selects `max(weight)` and nothing else, so the sparkline has no tempo to show; `ExerciseDetailSheet`'s "@ 3-1-1" line is the **profile recommendation for the current intensity setting, not what was logged**, so it will read `3-1-1` for an exercise only ever logged at `4-0-1` — worse than blank, because it looks like history. Logged tempo renders in exactly one place: the completed-set list inside the live `ExerciseCard` (`:157`), which vanishes with the session. Smallest fix: add `tempo` to the `/api/overload` projection and render it beside `LAST — 185 lb` in `OverloadSparkline` — one SQL column, one span. Full reasoning in `docs/TEMPO_ACCEPTANCE.md` §5; it is also a named `it.todo` in `lib/tempo-acceptance.test.ts`, so it shows in every test run. Owner: **Nolan** (the projection) then **Kevin** (the span), design call **Ivy's** if it becomes a per-set history sheet instead. |
| 15 | [MINOR] [since 2026-10-10] **`log_entries.tempo` has no `CHECK` constraint, unlike `set_type`.** As of card `cb0f0c75` the three-digit tempo shape is enforced in the Custom box *and* in `POST /api/log`, which closes the realistic path. The database itself would still accept anything written another way, and rows predating the validator may already hold garbage. Adding the constraint is a migration against live rows, so it needs the existing values looked at first and Dino's go-ahead. Owner: **Nolan**, guarded work. |

---

## Settled

Done **and** verified on 2026-08-29. Prune after about a week.

- **The reported phone overflow on the branded gym page was not real — the measuring tool was
  wrong, and the tool is now fixed.** This closes what this board carried as Queued finding #10,
  a MAJOR: *"the live `/g/ironforge` lays out 500px of content in a 390px viewport."* It does not.
  Measured against the live site with Chrome's device emulation (`Emulation.setDeviceMetricsOverride`,
  the same mechanism DevTools' device toolbar uses): **viewport 390px, content 390px, zero elements
  past the right edge** — and the same at 320px, on all four `/g/<slug>` surfaces, and at 768 /
  1024 / 1440. The four controls the finding named as cut off were each measured individually and
  all end at **370px** or less inside a 390px viewport, the layout's 20px gutter intact.
  **The cause of the false reading:** `capture.mjs` and `probe-overflow.mjs` size the viewport with
  `--window-size`, and **macOS Chrome refuses to open a window narrower than ~500px**, so the page
  was laid out at 500 and the screenshot then clipped back to 390 — which is why buttons *looked*
  cut off. Proved by asking for a 200px window and still being handed 500. The fix is a correct
  measuring tool, `npm run measure:viewport -- <url> <width> [--strict]`
  (`scripts/measure-viewport.mjs`): it refuses to report at all if the layout viewport it got is
  not the one requested, and names the offending elements widest-first when there is a real
  overflow. Proven to bite — pointed at a deliberate 500px-wide element it names it and exits 1;
  against the real gym page it exits 0. **No application code or CSS was changed**, and
  `overflow-x: hidden` was deliberately not reached for. `tsc` exit 0 and the full suite
  (38 files / 449 tests) unchanged and green. Full write-up: `docs/FIX_MOBILE_OVERFLOW.md`.
  *Worth keeping rather than pruning: this is the second time viewport-measuring tooling has misled
  a session in this repo — see the `browser-mobile-viewport` note.*

- **The site is live on both addresses and every public page works.** Checked one at a time
  against `https://www.liveelevated.fit`: home, `/welcome`, `/pro`, `/exercises`, `/routines`,
  `/plan`, `/daily5`, `/settings`, `/setup`, `/sign-in`, `/llms.txt`, `/robots.txt`,
  `/sitemap.xml`, `/manifest.webmanifest` — all HTTP **200**. The bare `liveelevated.fit`
  correctly forwards to the `www` version. Bad or private links (`/portal/<junk>`, `/s/<junk>`,
  a gym name that doesn't exist) correctly return 404 rather than an error page.
- **The expensive bot-traffic problem is genuinely fixed — confirmed in production, not just in
  code.** This was the point of the last four commits. The July incident was bots hitting one gym
  page with thousands of junk web addresses (`?v=1`, `?v=2`, …), each one billed as a fresh page
  build. Verified today by doing the same thing three times with random values against the real
  live gym page: all three returned `x-vercel-cache: HIT` — meaning Vercel served a stored copy
  and did **no** work. The gym's exercise library page behaves the same way. This is the strongest
  evidence on this board: the fix works where it matters, on the live site, under the exact
  traffic pattern that caused the bill.
- **The `/g/[slug]` crash that followed that fix is gone.** On 25–26 July the caching change broke
  the gym pages with a `DYNAMIC_SERVER_USAGE` error and had to be rolled back, then re-landed with
  a database-layer fix (`39360ca`). Verified live: `/g/ironforge` returns **200** and renders the
  real gym — the name "Iron Forge" appears in the page — as do that gym's exercise library, its
  workout builder and its printable QR poster.
- **The app's database is backed up, and the backup is confirmed real.** Not this repo's job — the
  nightly Neon backup is owned by the `pka-tools`/`life-os` side — but it is this repo's data, so
  it matters here. Verified in the job's own log: last successful run **2026-08-28**, producing a
  73,404-byte dump of the `vitality_tracker` database containing 129 objects, and then
  independently confirmed as synced to Google Drive. The scheduled job's last exit status is
  **0** (`launchctl list`), and its error log is empty.
- **The automated tests all pass, and none are switched off.** `npm test` exits **0**:
  **37 test files, 441 tests, 441 passed, 0 failed, 0 skipped** — re-run at the end of this
  reconcile, up from 36 files / 437 tests, the four new tests being the llms.txt manifest guards
  described below. Verified separately that there are no disabled or "to-do" tests hiding in the
  suite — searching every test file for the usual markers (`.skip`, `.todo`, `.only`) returns
  nothing. Worth noting what this does *not* prove: a green suite says the code is correct, never
  that a human can reach the feature on a screen. That distinction is exactly why Blocked #2 is
  where it is.
- **The site builds and the code-quality checker is clean.** `npm run build` exits **0**,
  generating 43 pages. `npm run lint` exits **0** with "No ESLint warnings or errors."
- **The two design-review items flagged as "should fix" on the Save-workout window were both
  fixed.** Verified in the current source, not taken on trust: the keyboard-focus bug (a focus
  instruction that pointed at nothing, so pressing the button never moved focus into the panel) is
  now correctly wired up in `StartSheet.tsx`; and the "Send exercise images" switch — which used
  to look like a fourth equal option rather than a setting belonging to the option above it — now
  uses the indented, shaded nested style the design system already defines for exactly that. The
  related one-line correction to `DESIGN.md` about photo cropping was also applied. *These are
  confirmed in the code; they have not been re-photographed on a screen since.*
- **The AI-crawler index is live and computes itself, so its numbers cannot go stale.**
  `/llms.txt` returns 200 and reports 291 exercises across 19 equipment types — both read
  directly from the same library file that drives the app.
- **The index now advertises only the gym that is actually live — shipped and confirmed on the
  live site.** This closes the item this board carried under Blocked until today: `/llms.txt` was
  pointing AI crawlers at
  `/g/vitality` and three pages under it, all four of which return HTTP 410 "Gone" because that
  demo gym was switched off at the network edge during the July bot-traffic incident. Shipped as
  commit **`81935d3`** on `main`. Verified after the deploy by fetching
  `https://www.liveelevated.fit/llms.txt` (HTTP **200**) and reading the gym links out of the
  response: it now lists `/g/ironforge` and its exercises, build and poster pages — the gym that
  really is live — and **none of the four retired `/g/vitality` links appear anywhere in it.**
  The structural half matters as much as the fix: the manifest and the edge middleware now read
  **one shared switch**, `lib/tenant-directory.ts` — verified in the source that
  `app/llms.txt/route.ts` imports `liveShowcaseTenants` from it and `middleware.ts` imports
  `isRetiredTenant` from the same module — so the list of live gyms and the list of retired ones
  can no longer drift apart the way they did. Four new tests in `app/llms.txt/route.test.ts`
  assert the manifest against that module.
- **The type-check gate is green — `npx tsc --noEmit` now exits 0.** This closes the first item
  this board carried under Queued findings until today:
  the checker reported one error, `TS2802` in `lib/profile.test.ts`. The cause was not the test.
  `tsconfig.json` carried **no `target`**, so TypeScript fell back to a default below ES2015 and
  refused to iterate the value. The fix was to set `target: ES2017` in `tsconfig.json` — the
  config was wrong and was corrected, rather than the error being suppressed or the test rewritten
  around it. Shipped in the same commit, `81935d3`. Verified by re-running `npx tsc --noEmit` in
  this repo: **exit 0**, no output. The other gates are unchanged and still clean — `npm run lint`
  and `npm run build` both as recorded above.
- **The shared agreement with the SyncroFit app is in sync.** `npm run check:syncrofit` reports
  "In sync with the hosted contract (v2)."
- **The cross-repo safety wall is installed here.** `.claude/settings.local.json` blocks edits
  into the other 17 project folders under `~/dev`, so a session opened in this repo cannot
  accidentally change another project. This is the protection added after concurrent sessions
  damaged each other's work in August.
- **This repo owns no scheduled jobs of its own.** Verified: there is no `vercel.json`, so no
  Vercel scheduled tasks are defined; no scheduled job on this Mac names this project; and there
  is no personal crontab. So — unlike some other projects — there is no scheduled job here that
  could be silently failing.
