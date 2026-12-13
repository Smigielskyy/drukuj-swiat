/**
 * robots.txt, generated at build time from the central indexing switch
 * (src/config/indexing.ts) so it always agrees with the page-level robots meta.
 * Emitted as the static file dist/robots.txt.
 */
import type { APIRoute } from 'astro';
import { INDEXING_MODE, robotsTxt } from '@/config/indexing';
import { SITE } from '@/data/site';

export const GET: APIRoute = ({ site }) =>
  new Response(robotsTxt(INDEXING_MODE, site ?? SITE.url), {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
