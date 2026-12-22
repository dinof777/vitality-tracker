// Link headers pointing AI tools from a page to /llms.txt and its Markdown copy.
// Plain .mjs because next.config.mjs cannot import the TypeScript page list; the
// patterns below are checked against that list in lib/ai-pages.test.ts.
export const LINKED_SOURCES = [
  '/', '/welcome', '/exercises', '/setup', '/build', '/routines', '/plan', '/daily5', '/pro',
  // ([^./]+) keeps /g/name.md itself from matching as a page.
  '/collections/:goal([^./]+)', '/g/:slug([^./]+)', '/g/:slug([^./]+)/exercises', '/g/:slug([^./]+)/build', '/g/:slug([^./]+)/poster',
];

export function aiPageLinks() {
  return LINKED_SOURCES.map((source) => {
    const md = source === '/' ? '/index.md' : `${source.replaceAll('([^./]+)', '')}.md`;
    return {
      source,
      headers: [
        { key: 'Link', value: `</llms.txt>; rel="describedby", <${md}>; rel="alternate"; type="text/markdown"` },
      ],
    };
  });
}
