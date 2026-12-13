/**
 * Locale configuration – single source of truth for languages.
 *
 * The site launches in Polish only. To add English later:
 *   1. add 'en' to LOCALES,
 *   2. add its entry to LOCALE_META,
 *   3. add the matching locale to the sitemap integration in astro.config.ts,
 *   4. create pages under src/pages/en/.
 */
export const LOCALES = ['pl'] as const;

export type Locale = (typeof LOCALES)[number];

export const DEFAULT_LOCALE: Locale = 'pl';

export const LOCALE_META: Record<Locale, { htmlLang: string; ogLocale: string; label: string }> = {
  pl: { htmlLang: 'pl', ogLocale: 'pl_PL', label: 'Polski' },
};
