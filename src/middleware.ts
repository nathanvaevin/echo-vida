/**
 * Lets the site be served from a sub-folder (BASE_PATH, e.g. on GitHub Pages)
 * without changing a single link in the pages.
 *
 * Links are written from the root everywhere ("/spaces/"). When a base path is
 * configured, this adds it to every root-relative href, src, action and poster
 * in the generated HTML. On a domain of its own there is no base path and the
 * pages pass through untouched.
 */
import { defineMiddleware } from 'astro:middleware';

const base = import.meta.env.BASE_URL.replace(/\/$/, '');

export const onRequest = defineMiddleware(async (_context, next) => {
  const response = await next();
  if (!base || !response.headers.get('content-type')?.includes('text/html')) return response;

  const html = await response.text();
  const rewritten = html.replace(/\b(href|src|action|poster)="\/(?!\/)([^"]*)"/g, (match, attr, rest) => {
    const path = `/${rest}`;
    return path === base || path.startsWith(`${base}/`) ? match : `${attr}="${base}${path}"`;
  });
  const headers = new Headers(response.headers);
  headers.delete('content-length');
  return new Response(rewritten, { status: response.status, headers });
});
