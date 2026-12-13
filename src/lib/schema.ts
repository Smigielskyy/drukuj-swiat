/**
 * Schema.org JSON-LD builders. Pure functions – no Astro dependencies – so
 * they can be unit tested once a test runner is introduced.
 */

export interface BreadcrumbItem {
  label: string;
  /** Site-relative path, e.g. "/realizacje/". */
  href: string;
}

export type JsonLdObject = Record<string, unknown>;

export function breadcrumbListSchema(items: readonly BreadcrumbItem[], siteUrl: string | URL): JsonLdObject {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.label,
      item: new URL(item.href, siteUrl).href,
    })),
  };
}

/**
 * Serialises JSON-LD for safe embedding in a <script> element:
 * escapes "<" so content can never close the script tag early.
 */
export function serializeJsonLd(data: JsonLdObject | JsonLdObject[]): string {
  return JSON.stringify(data).replace(/</g, '\\u003c');
}

/**
 * WebSite schema for the homepage. Intentionally not Organization /
 * LocalBusiness: no registered business details exist yet.
 */
export function websiteSchema(name: string, url: string, language: string): JsonLdObject {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name,
    url,
    inLanguage: language,
  };
}
