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
 * Contact values not yet supplied are `null`: they render as a clearly
 * marked placeholder and are never emitted in structured data. Do not fill
 * them with guessed or example data.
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
    phone: string | null;
    email: string | null;
    /** Area served, e.g. a city or region. */
    serviceArea: string | null;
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
  },
  social: [],
};

/**
 * Staging switch. While `false`, every page is rendered with
 * `<meta name="robots" content="noindex, nofollow">` (and public/robots.txt
 * blocks all crawlers). Set to `true` only at launch, together with the
 * launch version of robots.txt.
 */
export const INDEXABLE = false;
