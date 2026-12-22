import { describe, it, expect } from 'vitest';
import { aiPages, markdownPath } from './ai-pages';
import { LINKED_SOURCES } from './ai-links.mjs';

const PRIVATE = /^\/(dashboard|admin|onboarding|portal|s|sign-in|sign-up|settings|api|workout|log)(\/|$)|\/branding$/;

const matches = (source: string, path: string) =>
  new RegExp(`^${source.replace(/:\w+\(\[\^\.\/\]\+\)/g, '[^./]+')}$`).test(path);

describe('the public page list', () => {
  it('holds no private page and no path twice', () => {
    const paths = aiPages().map((p) => p.path);
    expect(paths.filter((p) => PRIVATE.test(p))).toEqual([]);
    expect(new Set(paths).size).toBe(paths.length);
  });

  it('has Markdown with a heading for every page', () => {
    for (const p of aiPages()) expect(p.markdown().startsWith('# '), markdownPath(p.path)).toBe(true);
  });

  it('never repeats the wrong domain from the /pro copy', () => {
    for (const p of aiPages()) expect(p.markdown()).not.toContain('liveelevatedpro.app');
  });

  it('gets a Link header on every page', () => {
    for (const p of aiPages()) {
      expect(LINKED_SOURCES.some((s) => matches(s, p.path)), p.path).toBe(true);
    }
  });
});
