// Title and description of every public platform page, approved by Dino
// 2026-12-22. The page tabs, share cards, /llms.txt and the Markdown copies all
// read them from here. Gym pages use lib/tenant-metadata.ts instead.
import type { Metadata } from 'next';
import { SAMPLE_EXERCISES } from './exercises';
import { TAG_BY_ID, tagsInCategory } from './tags';
import { SITE_URL } from './site';

const EXERCISES = SAMPLE_EXERCISES.length;

export interface PageText {
  title: string;
  description: string;
}

const PAGES: Record<string, PageText> = {
  '/': {
    title: 'Free Workout Builder for Home or Gym | Live Elevated',
    description: 'Build a workout around your goal, equipment and time in under a minute. Free, no account.',
  },
  '/welcome': {
    title: 'How Live Elevated Builds Your Workout',
    description: 'See how the free builder turns your goal, gear and minutes into a workout, then build your first one.',
  },
  '/exercises': {
    title: `${EXERCISES} Illustrated Exercises by Equipment | Live Elevated`,
    description: 'Search illustrated exercises for dumbbells, bands, bodyweight and machines, with coaching cues.',
  },
  '/setup': {
    title: 'Set Up Your Workout Plan | Live Elevated',
    description: 'Pick your goal, focus, equipment and intensity. Four taps, no account.',
  },
  '/build': {
    title: 'Build Your Own Workout | Live Elevated',
    description: 'Choose your exercises, order them, then log the session or save it as a routine.',
  },
  '/routines': {
    title: 'Saved Workout Routines | Live Elevated',
    description: 'Build and reuse your own routines and send them to the SyncroFit interval timer.',
  },
  '/plan': {
    title: 'Weekly Workout Planner | Live Elevated',
    description: 'Plan 3 to 6 training days across strength, cardio, balance and flexibility.',
  },
  '/daily5': {
    title: 'Daily 5 Habit Checklist and Streak | Live Elevated',
    description: 'Five small daily habits for mobility, mindset, water and recovery. Keep your streak.',
  },
  '/pro': {
    title: 'White-Label Workout App for Gyms and Trainers | Live Elevated Pro',
    description:
      'Give clients a workout app with your logo and colors. For personal trainers, studios, gyms and online coaches. Free to start.',
  },
};

function collectionText(id: string): PageText | null {
  const tag = TAG_BY_ID[id];
  if (!tag || !tagsInCategory(tag.category).includes(tag)) return null;
  if (id === 'physical-therapy') {
    return {
      title: 'Physical Therapy Exercises by Body Area | Live Elevated',
      description:
        'Staged rehab movements for knee, shoulder, ankle, hip and back. General information, not medical advice.',
    };
  }
  if (tag.category === 'area') {
    return {
      title: `${tag.label} Rehab Exercises in 3 Stages | Live Elevated`,
      description: `Staged ${tag.label.toLowerCase()} movements with cues, from early range to strengthening. General information, not medical advice.`,
    };
  }
  if (tag.category !== 'goal') return null;
  return {
    title: `${tag.label} Exercises | Live Elevated`,
    description: `Illustrated ${tag.label.toLowerCase()} exercises with coaching cues. Build a routine from them for free.`,
  };
}

export function pageText(path: string): PageText {
  const collection = path.match(/^\/collections\/([^/]+)$/);
  const text = collection ? collectionText(collection[1]) : PAGES[path];
  if (!text) throw new Error(`No page text for ${path}`);
  return text;
}

const markdownHref = (path: string) => (path === '/' ? '/index.md' : `${path}.md`);

/** Full metadata for one public platform page. */
export function pageMeta(path: string): Metadata {
  const { title, description } = pageText(path);
  const url = path === '/' ? SITE_URL : `${SITE_URL}${path}`;
  const image = path === '/pro' ? '/marketing/pro-build-send.jpg' : '/marketing/hero-consumer.jpg';
  return {
    title,
    description,
    alternates: { canonical: url, types: { 'text/markdown': markdownHref(path) } },
    openGraph: { title, description, url, siteName: 'Live Elevated', type: 'website', images: [image] },
    twitter: { card: 'summary_large_image', title, description, images: [image] },
  };
}
