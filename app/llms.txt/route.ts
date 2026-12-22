import { SAMPLE_EXERCISES, EQUIPMENT_ORDER } from '@/lib/exercises';
import { LIVE_URL } from '@/lib/site';
import { aiPages, markdownPath, type AiSection } from '@/lib/ai-pages';

export const dynamic = 'force-dynamic';

// /llms.txt, built from the public page list in lib/ai-pages.ts, so it cannot
// link a private page or a gym the edge has switched off.
const SECTIONS: [AiSection, string][] = [
  ['app', 'The training app'],
  ['programs', 'Exercise programs'],
  ['pro', 'Live Elevated Pro: white-label for gyms and trainers'],
  ['gym', 'Example gym'],
];

export async function GET(): Promise<Response> {
  const exercises = SAMPLE_EXERCISES.length;
  const equip = EQUIPMENT_ORDER.length;
  const pages = aiPages();

  const lines: string[] = [
    '# Live Elevated',
    '',
    `> Live Elevated is a mobile-first workout app for anyone who trains, anywhere: a ${exercises}-exercise illustrated library across ${equip} equipment types, with time-budgeted workout generation, routines, weekly planning, and a daily mobility habit. Live Elevated Pro is the white-label version for gyms and personal trainers.`,
    '',
    'The training app is free and needs no account. Live Elevated Pro gives each gym its own branded space at /g/<slug>; its core is free to start, and the paid Pro tier is not on sale yet. Workouts run on SyncroFit (https://www.mysyncrofit.com), a separate interval timer app. Rehab programs are general information, not medical advice.',
    ...SECTIONS.flatMap(([id, heading]) => {
      const inSection = pages.filter((p) => p.section === id);
      if (!inSection.length) return [];
      return ['', `## ${heading}`, ...inSection.map((p) => `- [${p.title}](${LIVE_URL}${markdownPath(p.path)}): ${p.description}`)];
    }),
    '',
    '## Optional',
    `- [Sitemap (XML)](${LIVE_URL}/sitemap.xml)`,
  ];

  return new Response(lines.join('\n') + '\n', {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'public, max-age=86400, s-maxage=86400',
    },
  });
}
