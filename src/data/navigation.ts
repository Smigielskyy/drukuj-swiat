/**
 * Site navigation, built from the page registry (src/data/pages.ts).
 * Pages that are not built yet resolve to the 404 page until their stage
 * is complete; the SEO check lists them as planned pages.
 */
import { PAGES, type PageLink } from '@/data/pages';

export type NavLink = PageLink;

export const MAIN_NAV: readonly NavLink[] = [PAGES.services, PAGES.business, PAGES.residential, PAGES.portfolio, PAGES.about];

export const CONTACT_LINK: NavLink = PAGES.contact;

export const LEGAL_NAV: readonly NavLink[] = [PAGES.privacy];
