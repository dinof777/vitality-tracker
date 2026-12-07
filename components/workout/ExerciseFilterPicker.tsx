'use client';

import { useMemo, useState } from 'react';
import type { Equipment } from '@/lib/database.types';
import { EQUIPMENT_LABEL } from '@/lib/exercises';
import { TAG_BY_ID, filterByFacets } from '@/lib/tags';
import ExerciseFacetFilters, { type FacetValue } from './ExerciseFacetFilters';
import ExerciseThumb from './ExerciseThumb';

export interface PickerItem {
  id: string;
  name: string;
  muscle_group: string | null;
  equipment: Equipment | null;
  image_url: string | null;
  tags?: string[];
  /** Extra line under the name — e.g. a gym's custom equipment name. */
  subtitle?: string | null;
  /** Movement family, so variations collapse into one entry. */
  family?: string;
  variant?: string;
}

interface Props {
  items: PickerItem[];
  pickedIds: Set<string>;
  onToggle: (id: string) => void;
  /** Tag ids applied before the user touches anything — e.g. arriving from the
   *  Physical Therapy collection with `physical-therapy` (+ a body area) set. */
  initialTags?: string[];
  /** Muscle groups applied up front, same idea. */
  initialMuscles?: string[];
}

// Multi-select builder picker: the shared facet controls (search + tag/muscle/
// equipment chips) over a family-collapsing grid you add from. Same filter brain
// as the add-to-routine / add-mid-workout pickers (see ExerciseFacetFilters).
export default function ExerciseFilterPicker({
  items,
  pickedIds,
  onToggle,
  initialTags = [],
  initialMuscles = [],
}: Props) {
  const [facets, setFacets] = useState<FacetValue>({
    q: '',
    tags: initialTags,
    equip: [],
    muscles: initialMuscles,
    // Open the filter panel up front when something's already applied, so the
    // pre-set focus is visible and removable rather than a silent narrowing.
    open: initialTags.length + initialMuscles.length > 0,
    mode: 'or',
  });
  const [openFamily, setOpenFamily] = useState<string | null>(null);

  // Chips combine by the user's Match toggle (Any = OR widens, All = AND narrows);
  // search always narrows — see filterByFacets.
  const results = useMemo(
    () =>
      filterByFacets(items, {
        tags: facets.tags,
        equipment: facets.equip,
        muscleGroups: facets.muscles,
        search: facets.q,
        mode: facets.mode,
      }),
    [items, facets.tags, facets.equip, facets.muscles, facets.q, facets.mode],
  );

  // Collapse a family into ONE row when more than one of its variations is in
  // view — the user picks the variation from inside. A lone survivor stays a
  // normal row (no point hiding one move behind a chooser).
  const rows = useMemo(() => {
    const byFamily = new Map<string, PickerItem[]>();
    for (const r of results) {
      if (r.family) byFamily.set(r.family, [...(byFamily.get(r.family) ?? []), r]);
    }
    const out: Array<{ kind: 'single'; item: PickerItem } | { kind: 'family'; family: string; items: PickerItem[] }> = [];
    const emitted = new Set<string>();
    for (const r of results) {
      const group = r.family ? byFamily.get(r.family) : undefined;
      if (group && group.length > 1) {
        if (!emitted.has(r.family!)) {
          emitted.add(r.family!);
          out.push({ kind: 'family', family: r.family!, items: group });
        }
        continue;
      }
      out.push({ kind: 'single', item: r });
    }
    return out;
  }, [results]);

  return (
    <div>
      <ExerciseFacetFilters
        items={items}
        value={facets}
        onChange={(patch) => setFacets((f) => ({ ...f, ...patch }))}
        resultCount={results.length}
        totalCount={items.length}
        entriesNote={rows.length !== results.length ? ` · ${rows.length} entries` : undefined}
      />

      {rows.length === 0 ? (
        <p className="rounded-lg border border-dashed border-border p-5 text-center text-body text-text-muted">
          Nothing matches those filters.
        </p>
      ) : (
        <ul className="space-y-2 md:grid md:grid-cols-2 md:gap-2 md:space-y-0 lg:grid-cols-3">
          {rows.map((row) => {
            /* ── A family: one entry, variations inside ─────────────────── */
            if (row.kind === 'family') {
              const open = openFamily === row.family;
              const chosen = row.items.filter((i) => pickedIds.has(i.id));
              const lead = row.items[0];
              return (
                <li key={`fam-${row.family}`} className="rounded-lg border border-border bg-surface">
                  <button
                    type="button"
                    onClick={() => setOpenFamily(open ? null : row.family)}
                    className="flex w-full items-center gap-3 p-2.5 text-left"
                    aria-expanded={open}
                  >
                    <ExerciseThumb equipment={lead.equipment} imageUrl={lead.image_url} name={row.family} size={38} />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-body font-semibold text-text-primary">{row.family}</span>
                      <span className="block truncate text-caption text-text-muted nums">
                        {row.items.length} variations
                        {chosen.length > 0 && ` · ${chosen.length} added`}
                      </span>
                    </span>
                    <span className={`shrink-0 text-caption ${chosen.length ? 'text-accent' : 'text-text-faint'}`}>
                      {open ? '▲' : `Choose ▾`}
                    </span>
                  </button>

                  {open && (
                    <ul className="border-t border-border p-2 pt-1">
                      {row.items.map((v) => {
                        const added = pickedIds.has(v.id);
                        return (
                          <li key={v.id} className="flex items-center gap-3 py-1.5">
                            <ExerciseThumb equipment={v.equipment} imageUrl={v.image_url} name={v.name} size={32} />
                            <span className="min-w-0 flex-1">
                              <span className="block truncate text-body text-text-primary">{v.variant ?? v.name}</span>
                              <span className="block truncate text-caption text-text-muted">
                                {[v.subtitle ?? (v.equipment ? EQUIPMENT_LABEL[v.equipment] : null), v.name]
                                  .filter(Boolean)
                                  .join(' · ')}
                              </span>
                            </span>
                            <button
                              type="button"
                              onClick={() => onToggle(v.id)}
                              className={`h-8 w-8 shrink-0 rounded-full text-caption ${
                                added ? 'bg-surface-raised text-text-muted' : 'bg-accent text-on-accent'
                              }`}
                              aria-label={added ? `Remove ${v.name}` : `Add ${v.name}`}
                            >
                              {added ? '✓' : '✚'}
                            </button>
                          </li>
                        );
                      })}
                    </ul>
                  )}
                </li>
              );
            }

            /* ── A one-off movement ─────────────────────────────────────── */
            const e = row.item;
            const added = pickedIds.has(e.id);
            return (
              <li key={e.id} className="flex items-center gap-3 rounded-lg border border-border bg-surface p-2.5">
                <ExerciseThumb equipment={e.equipment} imageUrl={e.image_url} name={e.name} size={38} />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-body font-semibold text-text-primary">{e.name}</span>
                  <span className="block truncate text-caption text-text-muted">
                    {[e.muscle_group, e.subtitle ?? (e.equipment ? EQUIPMENT_LABEL[e.equipment] : null)]
                      .filter(Boolean)
                      .join(' · ')}
                  </span>
                  {(e.tags ?? []).length > 0 && (
                    <span className="mt-0.5 flex flex-wrap gap-1">
                      {(e.tags ?? []).slice(0, 3).map((t) => (
                        <span key={t} className="rounded bg-accent/10 px-1.5 py-0.5 text-[0.6rem] text-accent">
                          {TAG_BY_ID[t]?.label ?? t}
                        </span>
                      ))}
                    </span>
                  )}
                </span>
                <button
                  type="button"
                  onClick={() => onToggle(e.id)}
                  className={`h-9 w-9 shrink-0 rounded-full text-label ${
                    added ? 'bg-surface-raised text-text-muted' : 'bg-accent text-on-accent'
                  }`}
                  aria-label={added ? `Remove ${e.name}` : `Add ${e.name}`}
                >
                  {added ? '✓' : '✚'}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
