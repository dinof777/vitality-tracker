'use client';

import Link from 'next/link';
import Image from 'next/image';
import { motion } from 'framer-motion';
import { SAMPLE_EXERCISES, EQUIPMENT_ORDER } from '@/lib/exercises';
import { Reveal, fadeUp, stagger } from '@/components/marketing/Reveal';
import {
  PRO_FEATURES,
  PRO_STEPS,
  PRO_SEGMENTS,
  PRO_HOW_IT_WORKS,
  PRO_FAQ,
} from '@/lib/marketing-copy';
import { liveShowcaseTenants } from '@/lib/tenant-directory';

// Counts come from the library module itself — the same source /llms.txt reads,
// so marketing copy can never drift from what's actually shipped.
const EXERCISES = SAMPLE_EXERCISES.length;
const EQUIP = EQUIPMENT_ORDER.length;
// Read from the tenant directory so the demo links never point at a retired gym.
const DEMO_HREF = `/g/${liveShowcaseTenants()[0].slug}`;

// A branded phone mock — a gym's app in THEIR colors (orange here), to show the
// white-label visually. The screen uses its own accent via CSS vars.
function PhoneMock() {
  const brand = { '--accent': '#f97316', '--on-accent': '#0b0b0c' } as React.CSSProperties;
  const moves = ['Goblet Squat', 'Push-Up', 'KB Swing', 'Plank'];
  return (
    <div className="relative mx-auto w-[256px] shrink-0 rounded-[2.6rem] border-[11px] border-[#26272c] bg-[#0a0a0b] shadow-lift">
      <div className="absolute left-1/2 top-2.5 z-10 h-1.5 w-16 -translate-x-1/2 rounded-full bg-[#26272c]" />
      <div style={brand} className="overflow-hidden rounded-[1.9rem] bg-background px-5 pb-6 pt-9">
        <div className="mb-6 flex items-center gap-2">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-accent text-body font-extrabold text-on-accent">IF</span>
          <span className="text-body font-bold text-text-primary">Iron Forge</span>
        </div>
        <p className="text-caption font-semibold tracking-wide text-accent">YOUR TRAINING APP</p>
        <h3 className="mb-4 text-h3 font-extrabold leading-tight text-text-primary">Train at Iron Forge.</h3>
        <div className="mb-4 flex h-10 w-full items-center justify-center rounded-md bg-accent text-caption font-semibold text-on-accent">
          START TODAY&apos;S WORKOUT
        </div>
        <p className="mb-2 text-[0.65rem] font-semibold tracking-wide text-text-muted">TODAY · FULL BODY</p>
        <div className="space-y-1.5">
          {moves.map((m, i) => (
            <div key={m} className="flex items-center gap-2 rounded-lg border border-border bg-surface px-2.5 py-2">
              <span className="flex h-5 w-5 items-center justify-center rounded-full border border-accent/40 text-[0.6rem] font-semibold text-accent">{i + 1}</span>
              <span className="text-caption text-text-primary">{m}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// The remote-delivery story — build, send, train — replaces the retired
// in-person "coach-client" band. See .design/marketing-imagery/
// DESIGN_BRIEF.md §6 for the corrected use case.

export default function ProLanding() {
  return (
    <div className="min-h-dvh bg-background text-text-primary">
      {/* Nav */}
      <header className="sticky top-0 z-30 border-b border-border/60 bg-background/80 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-4">
          <span className="flex items-center gap-2 text-h3 font-extrabold">
            <span className="flex h-7 w-7 items-center justify-center rounded-md bg-accent text-on-accent">L</span>
            Live Elevated<span className="text-accent">Pro</span>
          </span>
          <nav className="flex items-center gap-4 text-caption">
            <Link href="/sign-in" className="text-text-muted hover:text-text-primary">Sign in</Link>
            <Link href="/sign-up" className="rounded-md bg-accent px-4 py-2 font-semibold text-on-accent">Start free</Link>
          </nav>
        </div>
      </header>

      {/* Hero */}
      <section className="relative isolate overflow-hidden px-5 pb-20 pt-12 sm:pt-16">
        <div className="absolute inset-0 -z-10">
          <Image
            src="/marketing/gallery-strength.jpg"
            alt=""
            fill
            aria-hidden
            loading="lazy"
            sizes="100vw"
            className="object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-background/70 via-background/90 to-background" />
        </div>
        <div aria-hidden className="pointer-events-none absolute left-1/2 top-0 h-96 w-[44rem] -translate-x-1/2 rounded-full bg-accent/10 blur-3xl" />
        <div className="relative mx-auto grid max-w-6xl items-center gap-12 lg:grid-cols-2">
          <motion.div variants={stagger} initial="hidden" animate="show" className="text-center lg:text-left">
            <motion.p variants={fadeUp} className="mb-4 text-label text-accent">WHITE-LABEL TRAINING PLATFORM</motion.p>
            <motion.h1 variants={fadeUp} className="text-balance text-[2.5rem] font-extrabold leading-[1.05] tracking-tight sm:text-[3.5rem]">
              Your gym&rsquo;s training app. <span className="text-accent">Branded as yours.</span>
            </motion.h1>
            <motion.p variants={fadeUp} className="mx-auto mt-5 max-w-xl text-body text-text-muted sm:text-lg lg:mx-0">
              Give your members a fully-branded workout app — your logo, your colors, your URL. Build from a{' '}
              {EXERCISES}-exercise illustrated library, share by QR, push to SyncroFit, and see who actually trained.
            </motion.p>
            <motion.div variants={fadeUp} className="mt-8 flex flex-col items-center gap-3 sm:flex-row lg:justify-start">
              <Link href="/sign-up" className="flex h-13 w-full items-center justify-center rounded-md bg-accent px-7 py-3 text-label text-on-accent transition active:scale-[0.98] sm:w-auto">
                Create your gym — free
              </Link>
              <Link href={DEMO_HREF} className="flex h-13 w-full items-center justify-center rounded-md border border-border px-7 py-3 text-label text-text-primary transition hover:bg-surface sm:w-auto">
                See a live demo →
              </Link>
            </motion.div>
            <motion.p variants={fadeUp} className="mt-6 text-caption text-text-faint">
              {EXERCISES} illustrated exercises · {EQUIP} equipment types · SyncroFit-connected
            </motion.p>
          </motion.div>
          <motion.div variants={fadeUp} initial="hidden" animate="show" className="flex justify-center">
            <PhoneMock />
          </motion.div>
        </div>
      </section>

      {/* Who it's for */}
      <section className="px-5 py-14">
        <Reveal className="mx-auto mb-3 max-w-2xl text-center">
          <p className="text-label text-accent">BUILT FOR</p>
        </Reveal>
        <motion.div variants={stagger} initial="hidden" whileInView="show" viewport={{ once: true }} className="mx-auto grid max-w-5xl gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {PRO_SEGMENTS.map((s) => (
            <motion.div key={s.title} variants={fadeUp} className="rounded-xl border border-border bg-surface p-5 text-center">
              <div className="mb-2 text-h2">{s.icon}</div>
              <h3 className="mb-1 text-h3 font-semibold">{s.title}</h3>
              <p className="text-caption text-text-muted">{s.body}</p>
            </motion.div>
          ))}
        </motion.div>
      </section>

      {/* The handoff — build, send, train */}
      <section className="px-5 py-14">
        <Reveal className="mx-auto mb-8 max-w-2xl text-center">
          <p className="mb-2 text-label text-accent">THE HANDOFF</p>
          <h2 className="text-h2 font-bold text-text-primary">You build it. They train wherever they are.</h2>
        </Reveal>
        <motion.div
          variants={stagger}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, margin: '-60px' }}
          className="mx-auto grid max-w-5xl gap-6 sm:grid-cols-3"
        >
          {PRO_HOW_IT_WORKS.map((step) => (
            <motion.div key={step.n} variants={fadeUp} className="flex flex-col gap-3">
              <div className="relative aspect-[4/5] overflow-hidden rounded-xl border border-border">
                <Image src={step.src} alt={step.alt} fill loading="lazy" sizes="(min-width: 640px) 33vw, 100vw" className="object-cover" />
                <span aria-hidden className="absolute left-3 top-3 flex h-11 w-11 items-center justify-center rounded-full bg-accent text-h3 font-extrabold text-on-accent shadow-lift ring-2 ring-background">
                  {step.n}
                </span>
              </div>
              <h3 className="text-h3 font-semibold text-text-primary">{step.title}</h3>
              <p className="text-body text-text-muted">{step.body}</p>
            </motion.div>
          ))}
        </motion.div>
      </section>

      {/* Features */}
      <section className="px-5 py-16">
        <Reveal className="mx-auto mb-10 max-w-2xl text-center">
          <h2 className="text-h1 font-bold">Everything a trainer needs — none of the build.</h2>
        </Reveal>
        <motion.div variants={stagger} initial="hidden" whileInView="show" viewport={{ once: true, margin: '-60px' }} className="mx-auto grid max-w-5xl gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {PRO_FEATURES.map((f) => (
            <motion.div key={f.title} variants={fadeUp} className="rounded-xl border border-border bg-surface p-5">
              <div className="mb-3 text-h2">{f.icon}</div>
              <h3 className="mb-1 text-h3 font-semibold text-text-primary">{f.title}</h3>
              <p className="text-body text-text-muted">{f.body}</p>
            </motion.div>
          ))}
        </motion.div>
      </section>

      {/* Put it on your website */}
      <section className="px-5 py-16">
        <Reveal className="mx-auto mb-10 max-w-2xl text-center">
          <p className="mb-2 text-label text-accent">ALREADY HAVE A WEBSITE?</p>
          <h2 className="text-h1 font-bold">Your training app goes on your site in one paste.</h2>
          <p className="mx-auto mt-3 max-w-xl text-body text-text-muted">
            Squarespace, Wix, WordPress — if you can paste HTML, you can add it. No developer needed.
          </p>
        </Reveal>
        <motion.div
          variants={stagger}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true }}
          className="mx-auto grid max-w-4xl gap-4 sm:grid-cols-3"
        >
          <motion.div variants={fadeUp} className="rounded-xl border border-border bg-surface p-5 text-center">
            <div className="mb-4 flex h-10 items-center justify-center rounded-md bg-accent text-caption font-semibold text-on-accent">
              Start Today&apos;s Workout
            </div>
            <h3 className="mb-1 text-h3 font-semibold">A button</h3>
            <p className="text-caption text-text-muted">Drop it anywhere on your site.</p>
          </motion.div>
          <motion.div variants={fadeUp} className="rounded-xl border border-border bg-surface p-5 text-center">
            <div className="mb-4 h-14 rounded-md border-2 border-dashed border-accent/40" />
            <h3 className="mb-1 text-h3 font-semibold">An embed</h3>
            <p className="text-caption text-text-muted">The whole app, inside a page on your site.</p>
          </motion.div>
          <motion.div variants={fadeUp} className="rounded-xl border border-border bg-surface p-5 text-center">
            <div className="mb-4 text-h1">▦</div>
            <h3 className="mb-1 text-h3 font-semibold">A QR code</h3>
            <p className="text-caption text-text-muted">Print it for your front desk, or a flyer.</p>
          </motion.div>
        </motion.div>
        <Reveal className="mx-auto mt-8 max-w-2xl text-center">
          <p className="mb-4 text-caption text-text-faint">Every option carries your branding automatically.</p>
          <Link href="/sign-up" className="inline-flex h-12 items-center justify-center rounded-md bg-accent px-6 text-label text-on-accent">
            Create your gym — free
          </Link>
        </Reveal>
      </section>

      {/* Train clients anywhere */}
      <section className="px-5 py-12">
        <Reveal className="mx-auto max-w-4xl rounded-2xl border border-border bg-surface p-8 text-center">
          <p className="mb-2 text-label text-accent">📍 NO GYM REQUIRED</p>
          <h2 className="mx-auto max-w-2xl text-h2 font-bold">
            Coach a client on the road exactly like one on the floor.
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-body text-text-muted">
            Traveling, remote, or just not in the building — send a workout, they run it. That&rsquo;s the whole
            handoff.
          </p>
          <div className="mx-auto mt-6 grid max-w-2xl gap-3 text-left sm:grid-cols-3">
            <div className="rounded-lg border border-border bg-background p-3">
              <p className="text-body font-semibold text-text-primary">Text a link</p>
              <p className="text-caption text-text-muted">One tap sends today&rsquo;s workout as a plain link — opens in any browser.</p>
            </div>
            <div className="rounded-lg border border-border bg-background p-3">
              <p className="text-body font-semibold text-text-primary">Or a QR code</p>
              <p className="text-caption text-text-muted">Print it, screenshot it, drop it in a DM — scanning opens the same workout.</p>
            </div>
            <div className="rounded-lg border border-border bg-background p-3">
              <p className="text-body font-semibold text-text-primary">They just train</p>
              <p className="text-caption text-text-muted">No login for them. Want the guided timer? One tap pushes it into SyncroFit.</p>
            </div>
          </div>
        </Reveal>
      </section>

      {/* How it works */}
      <section className="px-5 py-16">
        <Reveal className="mx-auto mb-10 max-w-2xl text-center">
          <p className="mb-2 text-label text-accent">LIVE IN MINUTES</p>
          <h2 className="text-h1 font-bold">Four steps to your branded app.</h2>
        </Reveal>
        <div className="mx-auto grid max-w-5xl gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {PRO_STEPS.map((s) => (
            <Reveal key={s.n} className="rounded-xl border border-border bg-surface p-6 text-center">
              <span className="mx-auto mb-3 flex h-11 w-11 items-center justify-center rounded-full bg-accent text-h3 font-extrabold text-on-accent">{s.n}</span>
              <h3 className="mb-1 text-h3 font-semibold">{s.title}</h3>
              <p className="text-body text-text-muted">{s.body}</p>
            </Reveal>
          ))}
        </div>
      </section>

      {/* SyncroFit callout */}
      <section className="px-5 py-12">
        <Reveal className="mx-auto max-w-4xl rounded-2xl border border-border bg-surface p-8 text-center">
          <p className="mb-2 text-label text-accent">⏱️ SYNCROFIT, CONNECTED</p>
          <h2 className="mx-auto max-w-2xl text-h2 font-bold">Hand a workout to the timer in one tap — and get told when your client finished it.</h2>
          <p className="mx-auto mt-3 max-w-xl text-body text-text-muted">
            Every workout you share carries your gym’s ID, so imports and completions flow back into your dashboard as real engagement — durations included.
          </p>
          <div className="mx-auto mt-6 grid max-w-2xl gap-3 text-left sm:grid-cols-3">
            <div className="rounded-lg border border-border bg-background p-3">
              <p className="text-body font-semibold text-text-primary">Equipment-aware</p>
              <p className="text-caption text-text-muted">Each exercise’s equipment tags through, so your workouts filter correctly in SyncroFit’s browser.</p>
            </div>
            <div className="rounded-lg border border-border bg-background p-3">
              <p className="text-body font-semibold text-text-primary">Your cues travel</p>
              <p className="text-caption text-text-muted">Per-exercise images &amp; coaching notes ride along into the timer.</p>
            </div>
            <div className="rounded-lg border border-border bg-background p-3">
              <p className="text-body font-semibold text-text-primary">Real results back</p>
              <p className="text-caption text-text-muted">Imports &amp; completions — with time &amp; rounds — land on the client.</p>
            </div>
          </div>
        </Reveal>
      </section>

      {/* FAQ */}
      <section className="px-5 py-16">
        <Reveal className="mx-auto mb-8 max-w-2xl text-center">
          <h2 className="text-h1 font-bold">Questions, answered.</h2>
        </Reveal>
        <div className="mx-auto max-w-2xl space-y-3">
          {PRO_FAQ.map((item) => (
            <Reveal key={item.q}>
              <details className="group rounded-xl border border-border bg-surface p-4 [&_summary::-webkit-details-marker]:hidden">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-3 text-body font-semibold text-text-primary">
                  {item.q}
                  <span className="shrink-0 text-h3 text-accent transition-transform group-open:rotate-45">+</span>
                </summary>
                <p className="mt-3 text-body text-text-muted">{item.a}</p>
              </details>
            </Reveal>
          ))}
        </div>
      </section>

      {/* Pricing teaser */}
      <section className="px-5 py-16">
        <Reveal className="mx-auto mb-8 max-w-2xl text-center">
          <h2 className="text-h1 font-bold">Start free. Upgrade when you grow.</h2>
        </Reveal>
        <div className="mx-auto grid max-w-3xl gap-4 sm:grid-cols-2">
          <Reveal className="rounded-xl border border-border bg-surface p-6">
            <p className="text-label text-text-muted">FREE</p>
            <p className="my-2 text-display text-text-primary">$0</p>
            <ul className="space-y-1.5 text-body text-text-muted">
              <li>✓ Your branded /g/ space</li>
              <li>✓ Full {EXERCISES}-exercise library</li>
              <li>✓ Custom exercises &amp; equipment</li>
              <li>✓ QR + SyncroFit sharing</li>
            </ul>
          </Reveal>
          <Reveal className="rounded-xl border border-accent/40 bg-surface p-6">
            <p className="text-label text-accent">PRO</p>
            <p className="my-2 text-display text-text-primary">Soon</p>
            <ul className="space-y-1.5 text-body text-text-muted">
              <li>✓ Everything in Free</li>
              <li>✓ Your own custom domain</li>
              <li>✓ Client engagement analytics</li>
              <li>✓ Multiple coaches</li>
            </ul>
          </Reveal>
        </div>
      </section>

      {/* Final CTA */}
      <section className="px-5 py-20">
        <Reveal className="mx-auto max-w-2xl text-center">
          <h2 className="text-balance text-h1 font-extrabold sm:text-[2.75rem]">Make it yours.</h2>
          <p className="mx-auto mt-3 max-w-md text-body text-text-muted">
            Spin up your gym&rsquo;s branded training app in a couple of minutes — free.
          </p>
          <Link href="/sign-up" className="mt-7 inline-flex h-14 items-center justify-center rounded-md bg-accent px-8 text-label text-on-accent transition active:scale-[0.98]">
            Create your gym — free
          </Link>
        </Reveal>
      </section>

      {/* Footer */}
      <footer className="border-t border-border px-5 py-8">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-3 text-caption text-text-faint sm:flex-row">
          <span>Live Elevated Pro</span>
          <nav className="flex gap-4">
            <Link href={DEMO_HREF} className="hover:text-text-muted">Demo</Link>
            <Link href="/sign-in" className="hover:text-text-muted">Sign in</Link>
            <Link href="/sign-up" className="hover:text-text-muted">Start free</Link>
          </nav>
          <span>Powered by Live Elevated</span>
        </div>
      </footer>
    </div>
  );
}
