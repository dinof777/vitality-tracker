import type { MetadataRoute } from 'next';
import { aiPages } from '@/lib/ai-pages';
import { SITE_URL } from '@/lib/site';

// The same public pages /llms.txt lists (lib/ai-pages.ts).
export default function sitemap(): MetadataRoute.Sitemap {
  return aiPages().map((p) => ({ url: `${SITE_URL}${p.path === '/' ? '' : p.path}` }));
}
