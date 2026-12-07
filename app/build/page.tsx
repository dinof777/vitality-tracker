'use client';

import { Suspense, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { SAMPLE_EXERCISES } from '@/lib/exercises';
import ExerciseThumb from '@/components/workout/ExerciseThumb';
import ExerciseFilterPicker, { type PickerItem } from '@/components/workout/ExerciseFilterPicker';
import { familyOf } from '@/lib/movement-families';
import { loadProfile } from '@/lib/profile';
import { EQUIPMENT_LABEL } from '@/lib/exercises';
import { TAG_BY_ID } from '@/lib/tags';
import { createRoutine, saveRoutineExercises } from '@/lib/routines';
import type { Equipment } from '@/lib/database.types';

// Build your own session: search the whole library, filter by goal/stage/pattern/
// area or equipment, order the exercises, then run it OR save it as a routine.
// Same session engine as a generated workout — /workout/active takes the ids.
//
// Pre-applied focus: arriving with `?tags=physical-therapy,shoulder` (e.g. from
// the Physical Therapy collection's "Build a routine" button) seeds the picker's
// filters so you land already narrowed to the body area you picked. `?title=`
// pre-names the routine.
function BuildYourOwnInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialTags = useMemo(
    () => (searchParams.get('tags') ?? '').split(',').map((t) => t.trim()).filter((t) => TAG_BY_ID[t]),
    [searchParams],
  );
  const initialMuscles = useMemo(
    () => (searchParams.get('muscle') ?? '').split(',').map((m) => m.trim()).filter(Boolean),
    [searchParams],
  );
  const presetTitle = searchParams.get('title')?.trim() || '';
  const hasPreset = initialTags.length + initialMuscles.length > 0;

  const [picked, setPicked] = useState<string[]>([]);
  // Default to the equipment in your profile — with a way out, since you might be
  // somewhere with different equipment today. A pre-set focus (e.g. a rehab area)
  // starts on the full library: you came to focus on a category, not to also be
  // silently narrowed by whatever equipment your profile happens to list.
  const [myGear, setMyGear] = useState<Equipment[] | null>(null);
  const [showAll, setShowAll] = useState(hasPreset);

  // Save-as-routine: reveal a name field, then create + populate the routine.
  const [naming, setNaming] = useState(false);
  const [routineName, setRoutineName] = useState(presetTitle);
  const [savingRoutine, setSavingRoutine] = useState(false);

  useEffect(() => {
    const p = loadProfile();
    setMyGear(p?.equipment?.length ? p.equipment : null);
  }, []);

  const saveRoutine = async () => {
    const name = routineName.trim();
    if (picked.length === 0 || !name || savingRoutine) return;
    setSavingRoutine(true);
    const routine = await createRoutine(name, null);
    if (!routine) {
      setSavingRoutine(false);
      return;
    }
    await saveRoutineExercises(
      routine.id,
      picked.map((exerciseId) => ({ exerciseId, sets: 3, reps: '8-12', tempo: '3-1-1' })),
    );
    router.push(`/routines/${routine.id}`);
  };

  const byId = useMemo(() => new Map(SAMPLE_EXERCISES.map((e) => [e.id, e])), []);
  const pickedIds = useMemo(() => new Set(picked), [picked]);

  const source = useMemo(
    () =>
      myGear && !showAll
        ? SAMPLE_EXERCISES.filter((e) => e.equipment && myGear.includes(e.equipment))
        : SAMPLE_EXERCISES,
    [myGear, showAll],
  );

  const items: PickerItem[] = useMemo(
    () =>
      source.map((e) => ({
        id: e.id,
        name: e.name,
        muscle_group: e.muscle_group,
        equipment: e.equipment,
        image_url: e.image_url,
        tags: e.tags,
        ...familyOf(e.name),
      })),
    [source],
  );

  const toggle = (id: string) => setPicked(pickedIds.has(id) ? picked.filter((p) => p !== id) : [...picked, id]);

  const move = (i: number, dir: -1 | 1) => {
    const next = [...picked];
    const t = i + dir;
    if (t < 0 || t >= next.length) return;
    [next[i], next[t]] = [next[t], next[i]];
    setPicked(next);
  };

  const start = () => {
    if (picked.length === 0) return;
    router.push(`/workout/active?ex=${picked.join(',')}`);
  };

  return (
    <main className="shell min-h-dvh px-4 pb-44 pt-8">
      <Link href="/" className="text-caption text-text-muted">
        ← Home
      </Link>
      <header className="mb-5 mt-2">
        <p className="text-label text-accent">BUILD YOUR OWN</p>
        <h1 className="text-h1 text-text-primary">
          {presetTitle ? presetTitle : 'Pick your exercises'}
        </h1>
        <p className="text-body text-text-muted">
          {hasPreset
            ? 'Filtered to your focus below — add a body area or clear it to widen. Run it or save it as a routine.'
            : 'Search the library, filter by what you’re working on, then run it or save it as a routine.'}
        </p>
      </header>

      {/* Your session so far — a sequential, ordered list; capped narrower
          than the ADD EXERCISES grid below so reordering never sprawls. */}
      <section className="mx-auto mb-5 w-full max-w-2xl">
        <div className="mb-2 flex items-baseline justify-between">
          <p className="text-label text-accent">YOUR SESSION</p>
          <span className="text-caption text-text-faint nums">
            {picked.length} exercise{picked.length === 1 ? '' : 's'}
          </span>
        </div>

        {picked.length === 0 ? (
          <p className="rounded-lg border border-dashed border-border p-5 text-center text-body text-text-muted">
            Nothing added yet — search below and tap ✚.
          </p>
        ) : (
          <ul className="space-y-2">
            {picked.map((id, i) => {
              const e = byId.get(id);
              if (!e) return null;
              return (
                <li key={id} className="flex items-center gap-2 rounded-lg border border-border bg-surface p-2.5">
                  <span className="w-4 shrink-0 text-center text-caption font-semibold text-text-faint nums">{i + 1}</span>
                  <ExerciseThumb equipment={e.equipment} imageUrl={e.image_url} name={e.name} size={36} />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-body font-semibold text-text-primary">{e.name}</span>
                    <span className="block truncate text-caption text-text-muted">{e.muscle_group}</span>
                  </span>
                  <span className="flex shrink-0 flex-col gap-1">
                    <button type="button" onClick={() => move(i, -1)} disabled={i === 0} className="flex h-11 w-11 items-center justify-center text-text-faint active:text-accent disabled:opacity-30" aria-label="Move up">▲</button>
                    <button type="button" onClick={() => move(i, 1)} disabled={i === picked.length - 1} className="flex h-11 w-11 items-center justify-center text-text-faint active:text-accent disabled:opacity-30" aria-label="Move down">▼</button>
                  </span>
                  <button type="button" onClick={() => toggle(id)} className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full text-caption text-destructive active:bg-surface-raised" aria-label={`Remove ${e.name}`}>✕</button>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      {/* Find moves */}
      <section>
        <div className="mb-2 flex items-baseline justify-between gap-2">
          <p className="text-label text-accent">ADD EXERCISES</p>
          {myGear && (
            <button type="button" onClick={() => setShowAll(!showAll)} className="text-caption text-accent">
              {showAll ? 'Just my equipment' : 'Show everything'}
            </button>
          )}
        </div>
        {myGear && (
          <p className="mb-2 text-caption text-text-faint">
            {showAll
              ? `Showing the full library — your equipment is ${myGear.map((e) => EQUIPMENT_LABEL[e]).join(', ')}.`
              : `Your equipment: ${myGear.map((e) => EQUIPMENT_LABEL[e]).join(', ')}.`}
          </p>
        )}
        <ExerciseFilterPicker
          items={items}
          pickedIds={pickedIds}
          onToggle={toggle}
          initialTags={initialTags}
          initialMuscles={initialMuscles}
        />
      </section>

      {/* Sticky action bar — run it now, or save the selection as a reusable
          routine. bottom-16 clears the global bottom tab bar (same pattern as
          the routine detail page's Start button). */}
      {picked.length > 0 && (
        <div className="fixed inset-x-0 bottom-16 border-t border-border bg-background/95 p-4 backdrop-blur">
          <div className="shell space-y-2">
            {naming && (
              <div className="flex gap-2">
                <input
                  autoFocus
                  value={routineName}
                  onChange={(e) => setRoutineName(e.target.value)}
                  placeholder="Name this routine"
                  className="h-11 min-w-0 flex-1 rounded-md border border-border bg-surface px-3 text-body text-text-primary placeholder:text-text-faint"
                />
                <button
                  type="button"
                  onClick={saveRoutine}
                  disabled={savingRoutine || !routineName.trim()}
                  className="h-11 shrink-0 rounded-md bg-accent px-4 text-label text-on-accent disabled:opacity-50"
                >
                  {savingRoutine ? 'SAVING…' : 'SAVE'}
                </button>
              </div>
            )}
            <div className="flex items-center gap-3">
              <button type="button" onClick={() => setPicked([])} className="shrink-0 text-caption text-text-faint">
                Clear
              </button>
              <button
                type="button"
                onClick={() => setNaming((v) => !v)}
                className="h-14 shrink-0 rounded-md border border-border px-4 text-label text-text-primary active:bg-surface"
              >
                {naming ? 'Cancel' : 'Save as routine'}
              </button>
              <button
                type="button"
                onClick={start}
                className="flex h-14 flex-1 items-center justify-center rounded-md bg-accent text-label text-on-accent active:scale-[0.98]"
              >
                START — {picked.length} EXERCISE{picked.length === 1 ? '' : 'S'}
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}

// useSearchParams needs a Suspense boundary in the App Router, or static
// generation of this route fails the build.
export default function BuildYourOwn() {
  return (
    <Suspense fallback={<main className="shell min-h-dvh px-4 pt-8" />}>
      <BuildYourOwnInner />
    </Suspense>
  );
}
