// Every public page, in one list. It drives /llms.txt, the Markdown copy of each
// page (/page.md) and /sitemap.xml. A page that is not listed has no Markdown
// copy, which is what keeps private pages (dashboard, admin, client portal,
// share links, sign-in) out. Text comes from the same modules the pages use.
import { SAMPLE_EXERCISES, EQUIPMENT_LABEL, EQUIPMENT_ORDER } from '@/lib/exercises';
import { TAG_BY_ID, REHAB_DISCLAIMER, groupByTag, hasTag, tagsInCategory } from '@/lib/tags';
import { DAILY_5 } from '@/lib/daily5';
import { GOAL_CHOICES } from '@/lib/pillars';
import { liveShowcaseTenants } from '@/lib/tenant-directory';
import {
  CONSUMER_FEATURES,
  CONSUMER_STEPS,
  SYNCROFIT_STEPS,
  PRO_FEATURES,
  PRO_STEPS,
  PRO_SEGMENTS,
  PRO_HOW_IT_WORKS,
  PRO_FAQ,
} from '@/lib/marketing-copy';
import type { Exercise } from '@/lib/database.types';

const EXERCISES = SAMPLE_EXERCISES.length;
const EQUIP = EQUIPMENT_ORDER.length;

export type AiSection = 'app' | 'programs' | 'pro' | 'gym';

export interface AiPage {
  path: string;
  title: string;
  description: string;
  section: AiSection;
  markdown: () => string;
}

/** `/` is served as /index.md; every other page is its own path plus `.md`. */
export function markdownPath(path: string): string {
  return path === '/' ? '/index.md' : `${path}.md`;
}

function doc(title: string, ...blocks: string[]): string {
  return [`# ${title}`, ...blocks].join('\n\n') + '\n';
}

const list = (items: string[]) => items.map((i) => `- ${i}`).join('\n');
const pairs = (items: { title: string; body: string }[]) => list(items.map((i) => `${i.title}: ${i.body}`));

// The /pro copy still names a domain (liveelevatedpro.app) that is not this
// site. Those lines are left out here until the page itself is corrected.
const right = (s: string) => !s.includes('liveelevatedpro.app');

function consumer(): string {
  return doc(
    'A workout, built around you, in under a minute',
    `Tell Live Elevated your goal, your equipment, and how much time you've got. It builds the workout from a ${EXERCISES}-exercise illustrated library. Log it there, or send it straight to SyncroFit's timer. Free, no account required.`,
    '## What you get',
    pairs(CONSUMER_FEATURES),
    '## How the builder works',
    pairs(CONSUMER_STEPS),
    '## SyncroFit',
    "Live Elevated doesn't have its own live workout timer. Every workout you build sends to SyncroFit's interval, AMRAP, or EMOM timer in one tap. You can also build your own timers in SyncroFit (https://www.mysyncrofit.com):",
    pairs(SYNCROFIT_STEPS),
  );
}

function pro(): string {
  return doc(
    "Your gym's training app, branded as yours",
    `Live Elevated Pro is a white-label training platform. Give your members a fully branded workout app: your logo, your colors, your URL. Build from a ${EXERCISES}-exercise illustrated library, share by QR, push to SyncroFit, and see who actually trained.`,
    '## Built for',
    pairs(PRO_SEGMENTS),
    '## You build it, they train wherever they are',
    pairs(PRO_HOW_IT_WORKS),
    '## Features',
    pairs(PRO_FEATURES.filter((f) => right(f.body))),
    '## Put it on your website',
    'Add a button, an embed, or a QR code to your own site. If you can paste HTML, you can add it.',
    '## Getting started',
    pairs(PRO_STEPS.filter((s) => right(s.body))),
    '## Questions',
    PRO_FAQ.filter((f) => right(f.a))
      .map((f) => `### ${f.q}\n\n${f.a}`)
      .join('\n\n'),
    '## Pricing',
    list([
      'Free ($0): your branded space, the full exercise library, custom exercises and equipment, QR and SyncroFit sharing.',
      'Pro (coming soon): everything in Free, your own custom domain, client engagement analytics, multiple coaches.',
    ]),
  );
}

function exerciseLine(ex: Exercise): string {
  const facts = [ex.muscle_group, ex.equipment ? EQUIPMENT_LABEL[ex.equipment] : null].filter(Boolean).join(', ');
  return `${ex.name}${facts ? ` (${facts})` : ''}${ex.default_cue ? `: ${ex.default_cue}` : ''}`;
}

function library(): string {
  const groups = EQUIPMENT_ORDER.map((eq) => ({ eq, items: SAMPLE_EXERCISES.filter((e) => e.equipment === eq) }))
    .filter((g) => g.items.length > 0)
    .map((g) => `## ${EQUIPMENT_LABEL[g.eq]}\n\n${list(g.items.map(exerciseLine))}`);
  return doc('Exercise library', `${EXERCISES} exercises across ${EQUIP} equipment types.`, ...groups);
}

/** The /collections/<tag> pages that exist: goal and area tags with exercises. */
function collections(): AiPage[] {
  return [...tagsInCategory('goal'), ...tagsInCategory('area')].flatMap((tag) => {
    const items = SAMPLE_EXERCISES.filter((e) => hasTag(e, tag.id));
    if (!items.length) return [];
    const stages = groupByTag(items, 'stage');
    const rest = items.filter((e) => !stages.some((g) => g.items.includes(e)));
    return [
      {
        path: `/collections/${tag.id}`,
        title: `${TAG_BY_ID[tag.id].label} exercises`,
        description: tag.description,
        section: 'programs' as const,
        markdown: () =>
          doc(
            tag.label,
            tag.description,
            ...(tag.clinical ? [REHAB_DISCLAIMER] : []),
            ...stages.map((s) => `## ${s.tag.label}\n\n${s.tag.description}\n\n${list(s.items.map(exerciseLine))}`),
            ...(rest.length ? [`## ${stages.length ? 'Also useful' : 'Exercises'}\n\n${list(rest.map(exerciseLine))}`] : []),
          ),
      },
    ];
  });
}

function screen(path: string, title: string, description: string, ...more: string[]): AiPage {
  return { path, title, description, section: 'app', markdown: () => doc(title, description, ...more) };
}

function gymPages(): AiPage[] {
  return liveShowcaseTenants().flatMap((g) =>
    (
      [
        ['', `${g.name} — branded gym app (live example)`, "A gym's public, themed home screen with a suggested workout for the day."],
        ['/exercises', `${g.name} — exercise library`, "The shared library plus the gym's own custom exercises and local names."],
        ['/build', `${g.name} — build a workout`, "Generate a workout from the gym's library, print it with a QR code, and send it to SyncroFit."],
        ['/poster', `${g.name} — QR poster`, 'A print-ready QR poster for the front desk or wall.'],
      ] as const
    ).map(([suffix, title, description]) => ({
      path: `/g/${g.slug}${suffix}`,
      title,
      description,
      section: 'gym' as const,
      markdown: () => doc(title, description),
    })),
  );
}

export function aiPages(): AiPage[] {
  return [
    { path: '/', title: 'Home', description: "Build today's workout: pick length, focus, intensity, and equipment.", section: 'app', markdown: consumer },
    { path: '/welcome', title: 'Welcome', description: 'What Live Elevated does, how the builder works, and how workouts hand off to SyncroFit.', section: 'app', markdown: consumer },
    { path: '/exercises', title: 'Exercise library', description: `All ${EXERCISES} exercises with muscle group, equipment, and coaching cues.`, section: 'app', markdown: library },
    screen('/setup', 'Set up your training', 'Four quick choices, no account: goal, focus, equipment, and intensity.', '## Goals', list(GOAL_CHOICES.map((g) => `${g.label}: ${g.hint}`))),
    screen('/build', 'Pick your own exercises', 'Search the library, filter by what you are working on, then run the session or save it as a routine.'),
    screen('/routines', 'Routines', 'Reusable workout blueprints you can build, favorite, and send to the SyncroFit timer.'),
    screen('/plan', 'Plan my week', 'A week across four pillars (strength, cardio, balance, flexibility) built from your level, goal, and equipment.'),
    screen('/daily5', 'Daily 5', 'A short daily checklist with a streak.', list(DAILY_5.map((i) => `${i.label}: ${i.subtitle}`))),
    ...collections(),
    { path: '/pro', title: 'Live Elevated Pro', description: 'The white-label platform for gyms and personal trainers: features, how it works, pricing.', section: 'pro', markdown: pro },
    ...gymPages(),
  ];
}
