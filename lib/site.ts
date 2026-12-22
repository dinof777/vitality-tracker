// Single source of truth for the app's public, canonical site URL. Used by
// Next metadata (metadataBase, OpenGraph/canonical), the PWA manifest
// (start_url/id), sitemap.xml, robots.txt, and /llms.txt — so a domain
// change is a one-line edit instead of a grep-and-replace.
//
// www is the address that answers without a redirect (the apex 308s to it).
// Override via NEXT_PUBLIC_SITE_URL if a deploy needs a different origin.
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL ?? 'https://www.liveelevated.fit').replace(
  '://liveelevated.fit',
  '://www.liveelevated.fit',
);
