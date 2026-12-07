import type { Equipment, Exercise } from './database.types';

// Exercise tagging system.
//
// Tags add the dimensions the columns can't express — what a movement is FOR
// (goal), where it fits in a progression (stage), and what it does to the body
// (pattern). Muscle group and equipment stay as columns (single source of truth);
// `filterExercises` queries across all of them together so callers never care
// which dimension lives where.

export type TagCategory = 'goal' | 'stage' | 'pattern' | 'area';

export interface Tag {
  id: string;
  category: TagCategory;
  label: string;
  description: string;
  /** Rehab/clinical goal — surfaces REHAB_DISCLAIMER wherever it's shown. */
  clinical?: boolean;
}

export const TAGS: Tag[] = [
  // ── Goal: what program this movement serves ────────────────────────────────
  // Rehab is one goal (physical-therapy) crossed with an AREA (below) and a
  // STAGE — so "Knee, Stage 2" is goal=physical-therapy + area=knee + stage-2,
  // rather than a separate goal tag per joint.
  { id: 'physical-therapy', category: 'goal', label: 'Physical Therapy', description: 'Rehab & recovery — pick a body area below', clinical: true },
  { id: 'mobility', category: 'goal', label: 'Mobility', description: 'Range of motion and tissue length' },
  { id: 'strength', category: 'goal', label: 'Strength', description: 'Rebuilding force production' },
  { id: 'stability', category: 'goal', label: 'Stability', description: 'Balance, control, and joint support' },

  // ── Area: the body region a rehab movement is for (composes with the PT goal) ─
  { id: 'knee', category: 'area', label: 'Knee', description: 'Knee rehab — post-replacement or knee-injury recovery', clinical: true },
  { id: 'shoulder', category: 'area', label: 'Shoulder', description: 'Rotator-cuff, impingement and scapular recovery', clinical: true },
  { id: 'ankle', category: 'area', label: 'Ankle', description: 'Post-sprain strength, balance and range', clinical: true },
  { id: 'hip', category: 'area', label: 'Hip', description: 'Hip rehab — post-op, arthritic, or impingement-safe hip mobility and loading', clinical: true },
  { id: 'low-back', category: 'area', label: 'Low Back', description: 'Lumbar spine — safe core stabilization and hip-hinge patterning for a deconditioned or disc-sensitive user', clinical: true },
  { id: 'upper-back', category: 'area', label: 'Upper/Mid Back', description: 'Thoracic spine, scapular control, and rounded-shoulder posture recovery', clinical: true },

  // ── Stage: where it sits in a recovery/progression arc ─────────────────────
  // Joint-agnostic: the same three-stage arc drives knee, shoulder and ankle
  // rehab, so the wording avoids naming a body part.
  { id: 'stage-1', category: 'stage', label: 'Stage 1 · Early', description: 'Gentle activation and range — off the feet or unloaded, little to no load through the joint' },
  { id: 'stage-2', category: 'stage', label: 'Stage 2 · Progressing', description: 'Active, partial load — building range and control' },
  { id: 'stage-3', category: 'stage', label: 'Stage 3 · Strengthening', description: 'Loaded and single-limb work — rebuilding real strength and function' },

  // ── Pattern: what the movement actually does ───────────────────────────────
  { id: 'knee-flexion', category: 'pattern', label: 'Knee flexion', description: 'Bending the knee — regaining the bend' },
  { id: 'knee-extension', category: 'pattern', label: 'Knee extension', description: 'Straightening the knee — regaining full extension' },
  { id: 'stretch', category: 'pattern', label: 'Stretch', description: 'Sustained lengthening hold' },
  { id: 'isometric', category: 'pattern', label: 'Isometric', description: 'Contract and hold — no joint movement' },
  { id: 'balance', category: 'pattern', label: 'Balance', description: 'Single-leg or unstable control' },
  { id: 'low-impact', category: 'pattern', label: 'Low impact', description: 'No jarring or jumping through the joint' },
  { id: 'seated-lying', category: 'pattern', label: 'Seated / lying', description: 'Done off the feet — no weight through the leg' },
  { id: 'weight-bearing', category: 'pattern', label: 'Weight bearing', description: 'Standing — load through the leg' },
];

export const TAG_BY_ID: Record<string, Tag> = Object.fromEntries(TAGS.map((t) => [t.id, t]));

export function tagLabel(id: string): string {
  return TAG_BY_ID[id]?.label ?? id;
}

export function tagsInCategory(category: TagCategory): Tag[] {
  return TAGS.filter((t) => t.category === category);
}

export function hasTag(ex: Exercise, tagId: string): boolean {
  return (ex.tags ?? []).includes(tagId);
}

/** Stage tags in progression order, for grouping a program by phase. */
export const STAGE_ORDER = ['stage-1', 'stage-2', 'stage-3'] as const;

export interface ExerciseFilter {
  /** Must have ALL of these tags. */
  allTags?: string[];
  /** Must have AT LEAST ONE of these tags (ignored when empty). */
  anyTags?: string[];
  equipment?: Equipment[];
  muscleGroups?: string[];
  /** Case-insensitive match on name. */
  search?: string;
}

/** One filter across tags + equipment + muscle group + name. */
export function filterExercises(list: Exercise[], f: ExerciseFilter): Exercise[] {
  const q = f.search?.trim().toLowerCase();
  return list.filter((ex) => {
    const tags = ex.tags ?? [];
    if (f.allTags?.length && !f.allTags.every((t) => tags.includes(t))) return false;
    if (f.anyTags?.length && !f.anyTags.some((t) => tags.includes(t))) return false;
    if (f.equipment?.length && !(ex.equipment && f.equipment.includes(ex.equipment))) return false;
    if (f.muscleGroups?.length && !(ex.muscle_group && f.muscleGroups.includes(ex.muscle_group))) return false;
    if (q && !ex.name.toLowerCase().includes(q)) return false;
    return true;
  });
}

/** The minimum shape the faceted filter needs — Exercise and PickerItem both fit. */
export interface FacetFilterable {
  name: string;
  muscle_group: string | null;
  equipment: string | null;
  tags?: string[];
}

/** How selected chips combine. */
export type FacetMode = 'and' | 'or';

export interface Facets {
  /** Tag ids across any categories. */
  tags?: string[];
  equipment?: string[];
  muscleGroups?: string[];
  /** Matches name or muscle group, case-insensitive. */
  search?: string;
  /** Chip combination — defaults to 'or'. See filterByFacets. */
  mode?: FacetMode;
}

/**
 * Faceted filter with a chip-combination mode. Search is ALWAYS the one AND —
 * the text box narrows whatever the chips matched, in either mode.
 *
 *   • 'or' (default) — every selected chip (tag of any category, equipment,
 *     muscle) is pooled, and an item matches if it satisfies ANY one. Adding a
 *     chip only ever WIDENS the list. "Knee" + "Shoulder" + "Stage 1" returns
 *     everything tagged knee, shoulder, OR stage-1.
 *   • 'and' — classic facets: OR **within** a category (two areas still widen),
 *     AND **across** categories (adding a stage narrows). Equipment and muscle
 *     group are each their own group, AND-ed in the same way.
 *
 * `registry` maps a tag id to its category for 'and' grouping (a gym's own tags
 * pass their registry); a tag missing from it becomes its own group so it still
 * filters rather than silently doing nothing.
 */
export function filterByFacets<T extends FacetFilterable>(
  list: T[],
  f: Facets,
  registry: Record<string, { category: TagCategory }> = TAG_BY_ID,
): T[] {
  const tags = f.tags ?? [];
  const equip = f.equipment ?? [];
  const muscles = f.muscleGroups ?? [];
  const anyChips = tags.length + equip.length + muscles.length > 0;
  const q = f.search?.trim().toLowerCase();
  const mode = f.mode ?? 'or';

  // AND mode: one predicate per group (each tag category, plus equipment and
  // muscle), OR-ing inside the group; every group must pass.
  const andGroups: Array<(item: FacetFilterable) => boolean> = [];
  if (mode === 'and') {
    const byCategory = new Map<TagCategory | string, string[]>();
    for (const id of tags) {
      const cat: TagCategory | string = registry[id]?.category ?? `unknown:${id}`;
      byCategory.set(cat, [...(byCategory.get(cat) ?? []), id]);
    }
    for (const ids of byCategory.values()) andGroups.push((item) => (item.tags ?? []).some((t) => ids.includes(t)));
    if (equip.length) andGroups.push((item) => item.equipment != null && equip.includes(item.equipment));
    if (muscles.length) andGroups.push((item) => item.muscle_group != null && muscles.includes(item.muscle_group));
  }

  return list.filter((item) => {
    if (anyChips) {
      if (mode === 'or') {
        // OR across the whole chip pool — one match anywhere is enough.
        const itemTags = item.tags ?? [];
        const matches =
          tags.some((t) => itemTags.includes(t)) ||
          (item.equipment != null && equip.includes(item.equipment)) ||
          (item.muscle_group != null && muscles.includes(item.muscle_group));
        if (!matches) return false;
      } else {
        for (const group of andGroups) if (!group(item)) return false;
      }
    }
    if (q && !item.name.toLowerCase().includes(q) && !(item.muscle_group ?? '').toLowerCase().includes(q)) return false;
    return true;
  });
}

/** Bucket a list by the tags of one category, in registry order. */
export function groupByTag(list: Exercise[], category: TagCategory): Array<{ tag: Tag; items: Exercise[] }> {
  return tagsInCategory(category)
    .map((tag) => ({ tag, items: list.filter((ex) => hasTag(ex, tag.id)) }))
    .filter((g) => g.items.length > 0);
}

/** Every tag actually in use on a list, for building filter chips. */
export function usedTags(list: Exercise[], category?: TagCategory): Tag[] {
  const seen = new Set(list.flatMap((ex) => ex.tags ?? []));
  return TAGS.filter((t) => seen.has(t.id) && (!category || t.category === category));
}

// Shown on any rehab/clinical collection. These are widely-used movements, not a
// prescription — programming after surgery belongs to the person's care team.
export const REHAB_DISCLAIMER =
  'General rehab movements for information only — not medical advice. Follow the protocol your surgeon or physical therapist gave you, start where they tell you to start, and stop if you feel sharp or increasing pain.';
