/**
 * Brand and contact information – single source of truth for the header,
 * footer, contact page and structured data.
 *
 * Business context: DrukujŚwiat is a small, privately operated venture.
 * No registered company is assumed – this file deliberately has NO legal
 * name, address or registration numbers (NIP / REGON / KRS). Legal pages
 * and required disclosures will be added later, based on the actual
 * business status.
 *
 * Contact values not yet supplied are `null`: they are not shown, or render
 * as a clearly marked placeholder, and are never emitted in structured data.
 * Do not fill them with guessed or example data.
 *
 * Confirmed (Phase B): activity run privately as unregistered activity
 * (działalność nierejestrowana) under the brand name only; public e-mail
 * kontakt@drukujswiat.pl; no public phone for now.
 */

export interface SocialProfile {
  label: string;
  url: string;
}

export interface SiteInfo {
  name: string;
  /** Short factual descriptor of the service. */
  tagline: string;
  url: string;
  contact: {
    /**
     * Public phone number. null = no public phone: nothing is shown (footer,
     * contact page). Adding a number here shows it in both places.
     */
    phone: string | null;
    email: string | null;
    /** Area served, e.g. a city or region. */
    serviceArea: string | null;
  };
  social: SocialProfile[];
  /**
   * Default Open Graph / social sharing image for every page without its
   * own. A file in public/ (stable URL); source: design/og/og-default.html.
   */
  ogImage: { src: string; alt: string; width: number; height: number };
}

export const SITE: SiteInfo = {
  name: 'DrukujŚwiat',
  tagline: 'Druk bezpośrednio na ścianach',
  url: 'https://drukujswiat.pl',
  contact: {
    phone: null,
    email: 'kontakt@drukujswiat.pl',
    serviceArea: 'Warszawa i całe województwo mazowieckie',
  },
  social: [],
  ogImage: {
    src: '/og/drukujswiat-og-default.png',
    alt: 'DrukujŚwiat – druk ścienny w Warszawie i na Mazowszu',
    width: 1200,
    height: 630,
  },
};

// Search-engine indexing (noindex, robots.txt, sitemap) is controlled
// centrally in src/config/indexing.ts.
