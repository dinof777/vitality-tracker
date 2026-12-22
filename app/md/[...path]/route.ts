import { aiPages, markdownPath } from '@/lib/ai-pages';
import { SITE_URL } from '@/lib/site';

// Serves /<page>.md (rewritten here by next.config.mjs). Unlisted paths, private
// ones included, are a 404.
export async function GET(_req: Request, props: { params: Promise<{ path: string[] }> }): Promise<Response> {
  const params = await props.params;
  const wanted = `/${params.path.join('/')}.md`;
  const page = aiPages().find((p) => markdownPath(p.path) === wanted);
  if (!page) return new Response('Not found\n', { status: 404 });

  return new Response(page.markdown(), {
    headers: {
      'Content-Type': 'text/markdown; charset=utf-8',
      Link: `<${SITE_URL}${page.path === '/' ? '' : page.path}>; rel="canonical"`,
      'Cache-Control': 'public, max-age=3600, s-maxage=86400',
    },
  });
}
