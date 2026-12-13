/**
 * Page registry – the single list of public pages and their URLs.
 *
 * Used by: navigation and footer (src/data/navigation.ts), breadcrumbs,
 * internal links in sections, the sitemap filter (astro.config.ts) and the
 * post-build SEO check (scripts/check-seo.ts).
 *
 * Every entry is a { label, href } pair, so it can be passed straight to a
 * nav link or a breadcrumb item. A page listed here may not be built yet:
 * links to it are reported by the SEO check as "planned", not as errors.
 * A built page that is not listed here (or nested under a listed page, like
 * /realizacje/<projekt>/) fails the SEO check.
 *
 * To rename a URL, change it here only. Free of Astro imports so it can be
 * used from astro.config.ts and plain Node scripts.
 */

export interface PageLink {
  /** Visible name in navigation and breadcrumbs. */
  label: string;
  /** Site-relative URL with a trailing slash. */
  href: string;
}

export const PAGES = {
  home: { label: 'Strona główna', href: '/' },
  services: { label: 'Usługi', href: '/druk-scienny/' },
  business: { label: 'Dla firm', href: '/dla-firm/' },
  residential: { label: 'Dla domu', href: '/dla-domu/' },
  portfolio: { label: 'Realizacje', href: '/realizacje/' },
  about: { label: 'O nas', href: '/o-nas/' },
  area: { label: 'Obszar działania', href: '/obszar-dzialania/' },
  contact: { label: 'Kontakt', href: '/kontakt/' },
  privacy: { label: 'Polityka prywatności', href: '/polityka-prywatnosci/' },
} as const satisfies Record<string, PageLink>;

export type PageKey = keyof typeof PAGES;

/**
 * Registered pages that are not published yet. Navigation and the footer
 * leave them out, so visitors never meet a link to a missing page. Remove a
 * page from this list in the same change that builds it.
 */
export const UNPUBLISHED: ReadonlySet<string> = new Set([PAGES.privacy.href]);

/** Whether a registered page is live and may be linked from navigation. */
export function isPublished(page: PageLink): boolean {
  return !UNPUBLISHED.has(page.href);
}

export const PAGE_LIST: readonly PageLink[] = Object.values(PAGES);

/**
 * Whether a URL path belongs to the registry: a listed page itself or a
 * page nested under one (e.g. /realizacje/projekt/). The homepage covers
 * only "/" itself.
 */
export function isRegisteredPath(path: string): boolean {
  return PAGE_LIST.some(({ href }) => path === href || (href !== '/' && path.startsWith(href)));
}
