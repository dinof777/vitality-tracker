'use client';

import { useMemo, useState } from 'react';
import type { Exercise } from '@/lib/database.types';
import { EQUIPMENT_LABEL, EQUIPMENT_ORDER, SAMPLE_EXERCISES } from '@/lib/exercises';
import { filterByFacets } from '@/lib/tags';
import ExerciseFacetFilters, { EMPTY_FACETS, type FacetValue } from './ExerciseFacetFilters';
import ExerciseThumb from './ExerciseThumb';
import ExerciseDetailSheet from './ExerciseDetailSheet';

interface ExercisePickerProps {
  excludeIds?: string[];
  onPick: (exercise: Exercise) => void;
  onClose?: () => void;
  exercises?: Exercise[];
  addLabel?: string;
}

// Add one exercise at a time — to a routine or mid-workout. Uses the SAME filter
// controls as the builder (search + goal/area/stage/movement/muscle/equipment),
// so "narrow down by type or search" works the same everywhere you add an
// exercise. Results stay grouped by equipment; a detail sheet previews before
// the add. (Equipment is now a filter chip, not a silent profile pre-filter —
// building a routine shouldn't hide an exercise just because your own profile
// lacks that gear.)
export default function ExercisePicker({
  excludeIds = [],
  onPick,
  onClose,
  exercises = SAMPLE_EXERCISES,
  addLabel = 'Add to workout',
}: ExercisePickerProps) {
  const [facets, setFacets] = useState<FacetValue>(EMPTY_FACETS);
  const [preview, setPreview] = useState<Exercise | null>(null);

  const available = useMemo(() => {
    const exclude = new Set(excludeIds);
    return exercises.filter((e) => !exclude.has(e.id));
  }, [exercises, excludeIds]);

  const filtered = useMemo(
    () =>
      filterByFacets(available, {
        tags: facets.tags,
        equipment: facets.equip,
        muscleGroups: facets.muscles,
        search: facets.q,
        mode: facets.mode,
      }),
    [available, facets.tags, facets.equip, facets.muscles, facets.q, facets.mode],
  );

  const groups = useMemo(
    () =>
      EQUIPMENT_ORDER.map((eq) => ({
        equipment: eq,
        label: EQUIPMENT_LABEL[eq],
        items: filtered.filter((e) => e.equipment === eq),
      })).filter((g) => g.items.length > 0),
    [filtered],
  );

  return (
    <div className="space-y-3 rounded-lg border border-border bg-surface p-3">
      <ExerciseFacetFilters
        items={available}
        value={facets}
        onChange={(patch) => setFacets((f) => ({ ...f, ...patch }))}
        resultCount={filtered.length}
        totalCount={available.length}
      />

      <div className="max-h-80 space-y-3 overflow-y-auto">
        {groups.map((g) => (
          <div key={g.equipment}>
            <p className="px-1 pb-1 text-caption text-text-faint">{g.label.toUpperCase()}</p>
            <div className="space-y-1">
              {g.items.map((e) => (
                <button
                  key={e.id}
                  type="button"
                  onClick={() => setPreview(e)}
                  className="flex w-full items-center gap-3 rounded-md px-2 py-2 text-left active:bg-surface-raised"
                >
                  <ExerciseThumb equipment={e.equipment} imageUrl={e.image_url} name={e.name} size={40} />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-body text-text-primary">{e.name}</span>
                    <span className="block text-caption text-text-faint">
                      {[e.muscle_group, e.equipment && EQUIPMENT_LABEL[e.equipment]].filter(Boolean).join(' · ')}
                    </span>
                  </span>
                  <span className="text-text-faint">›</span>
                </button>
              ))}
            </div>
          </div>
        ))}
        {groups.length === 0 && (
          <p className="px-3 py-4 text-center text-caption text-text-faint">No matches.</p>
        )}
      </div>
      {onClose && (
        <button
          type="button"
          onClick={onClose}
          className="h-10 w-full rounded-md border border-border text-label text-text-muted"
        >
          Done
        </button>
      )}

      {preview && (
        <ExerciseDetailSheet
          exercise={preview}
          onClose={() => setPreview(null)}
          actionLabel={addLabel}
          onAction={() => {
            onPick(preview);
            setPreview(null);
          }}
        />
      )}
    </div>
  );
}
