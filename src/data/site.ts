/**
 * Company information – single source of truth for the header, footer,
 * contact page and structured data.
 *
 * Every value that has not yet been supplied by DrukujŚwiat is `null`.
 * `null` values render as a clearly marked placeholder (see Placeholder.astro)
 * and are never emitted in structured data. Do not fill these in with
 * guessed or example data.
 */

export interface SocialProfile {
  label: string;
  url: string;
}

export interface SiteInfo {
  name: string;
  /** Short factual descriptor (from the project brief). */
  tagline: string;
  url: string;
  contact: {
    phone: string | null;
    email: string | null;
    /** Area served, e.g. a city or region. */
    serviceArea: string | null;
    openingHours: string | null;
  };
  company: {
    legalName: string | null;
    address: string | null;
    nip: string | null;
    regon: string | null;
  };
  social: SocialProfile[];
}

export const SITE: SiteInfo = {
  name: 'DrukujŚwiat',
  tagline: 'Druk bezpośrednio na ścianach',
  url: 'https://drukujswiat.pl',
  contact: {
    phone: null,
    email: null,
    serviceArea: null,
    openingHours: null,
  },
  company: {
    legalName: null,
    address: null,
    nip: null,
    regon: null,
  },
  social: [],
};

/**
 * Staging switch. While `false`, every page is rendered with
 * `<meta name="robots" content="noindex, nofollow">` (and public/robots.txt
 * blocks all crawlers). Set to `true` only at launch (Stage 9), together
 * with the launch version of robots.txt.
 */
export const INDEXABLE = false;
