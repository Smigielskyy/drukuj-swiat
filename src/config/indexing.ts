/**
 * Search-engine indexing switch – the single source of truth for:
 *   - the page-level `<meta name="robots">` (SEO.astro),
 *   - robots.txt (src/pages/robots.txt.ts),
 *   - the sitemap and its <link> in <head> (astro.config.ts, BaseLayout.astro).
 *
 * Default is STAGING: every page is "noindex, nofollow", robots.txt disallows
 * all crawling and no sitemap is generated or advertised.
 *
 * Production indexing needs TWO deliberate actions (two locks):
 *   1. LAUNCH_APPROVED = true below – a reviewed, committed code change;
 *   2. the build is run with the environment variable SITE_INDEXING=production:
 *        SITE_INDEXING=production npm run build
 *
 * Any other combination builds a staging site. Requesting production while
 * LAUNCH_APPROVED is still false fails the build, so an indexable site can
 * never be produced by accident – and once launched, a plain `npm run build`
 * (e.g. for a staging copy) still produces a noindex site.
 *
 * Kept free of Astro/Node imports so it can be used from astro.config.ts and
 * from components, and unit tested.
 */

/** Launch lock. Change to `true` only in the approved launch stage. */
export const LAUNCH_APPROVED = false;

export type IndexingMode = 'staging' | 'production';

/** Name of the build-time environment variable that requests production indexing. */
export const INDEXING_ENV_VAR = 'SITE_INDEXING';

/**
 * Resolves the indexing mode from the build environment and the launch lock.
 * Pure function: throws when production is requested before launch approval.
 */
export function resolveIndexingMode(requested: string | undefined, launchApproved: boolean): IndexingMode {
  const value = requested?.trim().toLowerCase();

  if (value === undefined || value === '' || value === 'staging') {
    return 'staging';
  }

  if (value === 'production') {
    if (!launchApproved) {
      throw new Error(
        `${INDEXING_ENV_VAR}=production was requested, but LAUNCH_APPROVED is false in src/config/indexing.ts. ` +
          'Indexing can only be enabled in the approved launch stage.',
      );
    }
    return 'production';
  }

  throw new Error(`Unknown ${INDEXING_ENV_VAR} value "${requested}". Use "staging" (default) or "production".`);
}

// Read without depending on Node typings; the static build always runs in Node.
const env = (globalThis as { process?: { env?: Record<string, string | undefined> } }).process?.env;

export const INDEXING_MODE: IndexingMode = resolveIndexingMode(env?.[INDEXING_ENV_VAR], LAUNCH_APPROVED);

/** True only for an approved production build. */
export const INDEXABLE: boolean = INDEXING_MODE === 'production';

/** robots.txt body for the given mode and site URL. */
export function robotsTxt(mode: IndexingMode, siteUrl: string | URL): string {
  if (mode === 'production') {
    return ['User-agent: *', 'Allow: /', '', `Sitemap: ${new URL('/sitemap-index.xml', siteUrl).href}`, ''].join('\n');
  }
  return [
    '# Staging build: crawling is disallowed and every page is noindex.',
    '# Indexing is enabled only by an approved production build (see src/config/indexing.ts).',
    'User-agent: *',
    'Disallow: /',
    '',
  ].join('\n');
}
