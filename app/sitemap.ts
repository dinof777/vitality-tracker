import type { MetadataRoute } from 'next';
import { aiPages } from '@/lib/ai-pages';
import { LIVE_URL } from '@/lib/site';

// The same public pages /llms.txt lists (lib/ai-pages.ts).
export default function sitemap(): MetadataRoute.Sitemap {
  return aiPages().map((p) => ({ url: `${LIVE_URL}${p.path === '/' ? '' : p.path}` }));
}
