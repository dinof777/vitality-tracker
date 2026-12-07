'use client';

import { useMemo } from 'react';
import type { Equipment } from '@/lib/database.types';
import { EQUIPMENT_LABEL } from '@/lib/exercises';
import { tagsInCategory, type FacetFilterable, type FacetMode, type TagCategory } from '@/lib/tags';
import { FILTER_TAG_CATEGORIES, TAG_CATEGORY_LABEL } from '@/lib/vocabulary';

// The one filter brain: search + collapsible tag/muscle/equipment chips, shared
// by every surface that lets you find an exercise — the builder (multi-select)
// and the add-to-routine / add-mid-workout pickers (single add). Each surface
// renders its own results LIST; this owns only the controls, so "narrow by type
// or search" behaves identically everywhere and lives in exactly one place.

export interface FacetValue {
  q: string;
  tags: string[];
  equip: string[];
  muscles: string[];
  open: boolean;
  /** How chips combine — 'or' widens, 'and' narrows across categories. */
  mode: FacetMode;
}

export const EMPTY_FACETS: FacetValue = { q: '', tags: [], equip: [], muscles: [], open: false, mode: 'or' };

const CATEGORIES: Array<{ id: TagCategory; label: string }> = FILTER_TAG_CATEGORIES.map((id) => ({
  id,
  label: TAG_CATEGORY_LABEL[id],
}));

export default function ExerciseFacetFilters({
  items,
  value,
  onChange,
  resultCount,
  totalCount,
  entriesNote,
}: {
  /** The full list the facets are computed from — only facets present here show. */
  items: FacetFilterable[];
  value: FacetValue;
  onChange: (patch: Partial<FacetValue>) => void;
  resultCount: number;
  totalCount: number;
  /** Optional extra note after the count, e.g. "· 12 entries" for family rows. */
  entriesNote?: string;
}) {
  const { q, tags, equip, muscles, open, mode } = value;

  // Only offer tags/equipment/muscles this list actually contains.
  const tagGroups = useMemo(() => {
    const seen = new Set(items.flatMap((e) => e.tags ?? []));
    return CATEGORIES.map((c) => ({ ...c, items: tagsInCategory(c.id).filter((t) => seen.has(t.id)) })).filter(
      (g) => g.items.length > 0,
    );
  }, [items]);

  const equipments = useMemo(
    () => Array.from(new Set(items.map((e) => e.equipment).filter(Boolean))) as Equipment[],
    [items],
  );

  const muscleGroups = useMemo(() => {
    const counts = new Map<string, number>();
    for (const e of items) if (e.muscle_group) counts.set(e.muscle_group, (counts.get(e.muscle_group) ?? 0) + 1);
    return Array.from(counts.entries())
      .sort((a, b) => b[1] - a[1])
      .map(([g]) => g);
  }, [items]);

  const toggle = (list: string[], key: 'tags' | 'equip' | 'muscles', v: string) =>
    onChange({ [key]: list.includes(v) ? list.filter((x) => x !== v) : [...list, v] } as Partial<FacetValue>);

  const activeFilters = tags.length + equip.length + muscles.length;

  return (
    <div>
      <input
        value={q}
        onChange={(e) => onChange({ q: e.target.value })}
        placeholder="Search exercises or muscle group…"
        className="mb-3 h-11 w-full rounded-md border border-border bg-surface px-3 text-body text-text-primary placeholder:text-text-faint"
      />

      {/* Filters collapse by default — results first, controls on demand. */}
      <button
        type="button"
        onClick={() => onChange({ open: !open })}
        aria-expanded={open}
        className={`mb-3 flex h-10 w-full items-center justify-between rounded-md border px-3 text-caption font-semibold ${
          activeFilters > 0 ? 'border-accent bg-accent/10 text-accent' : 'border-border bg-surface text-text-muted'
        }`}
      >
        <span>Filters{activeFilters > 0 ? ` · ${activeFilters}` : ''}</span>
        <span>{open ? '▲' : '▼'}</span>
      </button>

      {open && (
        <div className="mb-3 rounded-lg border border-border bg-surface p-3">
          {/* How chips combine. Any = OR (widen), All = AND across categories (narrow). */}
          <div className="mb-3 flex items-center justify-between gap-2">
            <span className="text-[0.65rem] font-semibold tracking-wide text-text-faint">MATCH</span>
            <div className="flex overflow-hidden rounded-md border border-border" role="group" aria-label="How filters combine">
              {(['or', 'and'] as const).map((m) => {
                const on = mode === m;
                return (
                  <button
                    key={m}
                    type="button"
                    aria-pressed={on}
                    onClick={() => onChange({ mode: m })}
                    className={`px-3 py-1 text-caption font-semibold transition ${
                      on ? 'bg-accent text-on-accent' : 'bg-surface text-text-muted'
                    }`}
                  >
                    {m === 'or' ? 'Any' : 'All'}
                  </button>
                );
              })}
            </div>
          </div>
          <p className="mb-3 text-[0.65rem] leading-snug text-text-faint">
            {mode === 'or'
              ? 'Any — show exercises matching any chip (adding chips widens).'
              : 'All — only exercises matching every category you pick (adding a category narrows).'}
          </p>

          {tagGroups.map((group) => (
            <div key={group.id} className="mb-2">
              <p className="mb-1 text-[0.65rem] font-semibold tracking-wide text-text-faint">
                {group.label.toUpperCase()}
              </p>
              <div className="flex flex-wrap gap-1.5">
                {group.items.map((t) => {
                  const on = tags.includes(t.id);
                  return (
                    <button
                      key={t.id}
                      type="button"
                      title={t.description}
                      onClick={() => toggle(tags, 'tags', t.id)}
                      className={`rounded-full border px-2.5 py-1 text-caption transition ${
                        on ? 'border-accent bg-accent text-on-accent' : 'border-border bg-surface text-text-muted'
                      }`}
                    >
                      {t.label}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}

          {muscleGroups.length > 1 && (
            <div className="mb-2">
              <p className="mb-1 text-[0.65rem] font-semibold tracking-wide text-text-faint">MUSCLE GROUP</p>
              <div className="flex flex-wrap gap-1.5">
                {muscleGroups.map((g) => {
                  const on = muscles.includes(g);
                  return (
                    <button
                      key={g}
                      type="button"
                      onClick={() => toggle(muscles, 'muscles', g)}
                      className={`rounded-full border px-2.5 py-1 text-caption transition ${
                        on ? 'border-accent bg-accent text-on-accent' : 'border-border bg-surface text-text-muted'
                      }`}
                    >
                      {g}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {equipments.length > 1 && (
            <div className="mb-3">
              <p className="mb-1 text-[0.65rem] font-semibold tracking-wide text-text-faint">EQUIPMENT</p>
              <div className="flex flex-wrap gap-1.5">
                {equipments.map((eq) => {
                  const on = equip.includes(eq);
                  return (
                    <button
                      key={eq}
                      type="button"
                      onClick={() => toggle(equip, 'equip', eq)}
                      className={`rounded-full border px-2.5 py-1 text-caption transition ${
                        on ? 'border-accent bg-accent text-on-accent' : 'border-border bg-surface text-text-muted'
                      }`}
                    >
                      {EQUIPMENT_LABEL[eq]}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}

      <div className="mb-2 flex items-center justify-between">
        <span className="text-caption text-text-faint nums">
          {resultCount} of {totalCount}
          {entriesNote}
        </span>
        {activeFilters > 0 && (
          <button
            type="button"
            onClick={() => onChange({ tags: [], equip: [], muscles: [] })}
            className="text-caption text-accent"
          >
            Clear filters
          </button>
        )}
      </div>
    </div>
  );
}
