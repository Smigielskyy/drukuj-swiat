/**
 * Post-build SEO checks – pure functions over the generated HTML, used by
 * scripts/check-seo.ts and unit tested in tests/seo-checks.test.ts.
 *
 * No Astro or third-party imports: runs in plain Node 24 (type stripping).
 * The HTML parsing is regex-based on purpose. It only reads tags that Astro
 * itself generates from our own components, so a full HTML parser (a new
 * dependency) is not needed.
 */

export type Level = 'error' | 'warning';

export interface Finding {
  level: Level;
  rule: string;
  message: string;
}

export interface PageInfo {
  /** URL path of the page: "/", "/dla-firm/", "/404.html". */
  path: string;
  title: string | null;
  description: string | null;
  robots: string | null;
  canonical: string | null;
  hasSitemapLink: boolean;
  /** Social sharing image: og:image, its declared size, twitter:image. */
  ogImage: string | null;
  ogImageWidth: string | null;
  ogImageHeight: string | null;
  twitterImage: string | null;
  /** Raw href values of <a> elements and action values of <form> elements. */
  links: string[];
  /** All id attributes, for same-page #fragment links. */
  ids: string[];
  /**
   * Files the page loads: src and srcset of images, sources and scripts, and
   * href of stylesheets, icons, preloads and the manifest.
   */
  assets: string[];
}

/** Recommended limits, in characters (Google truncates by pixel width). */
export const LIMITS = { titleMax: 60, descriptionMin: 70, descriptionMax: 160 } as const;

const ENTITIES: Record<string, string> = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ' };

export function decodeEntities(text: string): string {
  return text.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (match, code: string) => {
    if (code[0] === '#') {
      const value = code[1] === 'x' || code[1] === 'X' ? parseInt(code.slice(2), 16) : parseInt(code.slice(1), 10);
      return Number.isNaN(value) ? match : String.fromCodePoint(value);
    }
    return ENTITIES[code.toLowerCase()] ?? match;
  });
}

/** Character count as a person sees it (code points, not UTF-16 units). */
export function textLength(text: string): number {
  return [...text].length;
}

/** "index.html" → "/", "dla-firm/index.html" → "/dla-firm/", "404.html" → "/404.html". */
export function htmlFileToPath(relativeFile: string): string {
  const file = relativeFile.replace(/\\/g, '/');
  if (file === 'index.html') return '/';
  if (file.endsWith('/index.html')) return `/${file.slice(0, -'index.html'.length)}`;
  return `/${file}`;
}

function attr(tag: string, name: string): string | null {
  const match = new RegExp(`\\s${name}="([^"]*)"`, 'i').exec(tag);
  return match?.[1] === undefined ? null : decodeEntities(match[1]);
}

function findTag(html: string, pattern: RegExp): string | null {
  return pattern.exec(html)?.[0] ?? null;
}

export function parsePage(html: string, path: string): PageInfo {
  const titleMatch = /<title>([\s\S]*?)<\/title>/i.exec(html);
  const description = findTag(html, /<meta\s[^>]*name="description"[^>]*>/i);
  const robots = findTag(html, /<meta\s[^>]*name="robots"[^>]*>/i);
  const canonical = findTag(html, /<link\s[^>]*rel="canonical"[^>]*>/i);
  const meta = (key: 'property' | 'name', value: string) => {
    const tag = findTag(html, new RegExp(`<meta\\s[^>]*${key}="${value}"[^>]*>`, 'i'));
    return tag ? attr(tag, 'content') : null;
  };
  return {
    path,
    title: titleMatch?.[1] === undefined ? null : decodeEntities(titleMatch[1].trim()),
    description: description ? attr(description, 'content') : null,
    robots: robots ? attr(robots, 'content') : null,
    canonical: canonical ? attr(canonical, 'href') : null,
    hasSitemapLink: /<link\s[^>]*rel="sitemap"/i.test(html),
    ogImage: meta('property', 'og:image'),
    ogImageWidth: meta('property', 'og:image:width'),
    ogImageHeight: meta('property', 'og:image:height'),
    twitterImage: meta('name', 'twitter:image'),
    links: [
      ...[...html.matchAll(/<a\s[^>]*>/gi)].flatMap(([tag]) => attr(tag, 'href') ?? []),
      ...[...html.matchAll(/<form\s[^>]*>/gi)].flatMap(([tag]) => attr(tag, 'action') ?? []),
    ],
    ids: [...html.matchAll(/\sid="([^"]+)"/gi)].flatMap((match) => match[1] ?? []),
    assets: [
      ...[...html.matchAll(/<(?:img|source|script)\s[^>]*>/gi)].flatMap(([tag]) => [
        ...[attr(tag, 'src') ?? ''].filter(Boolean),
        ...(attr(tag, 'srcset') ?? '')
          .split(',')
          .map((candidate) => candidate.trim().split(/\s+/)[0] ?? '')
          .filter(Boolean),
      ]),
      ...[...html.matchAll(/<link\s[^>]*>/gi)]
        .filter(([tag]) => /\srel="(?:stylesheet|icon|apple-touch-icon|preload|modulepreload|manifest)"/i.test(tag))
        .flatMap(([tag]) => attr(tag, 'href') ?? []),
    ],
  };
}

/**
 * Every file a page loads must exist in the build: a missing or renamed image,
 * stylesheet, script or icon fails the check. External URLs are not checked;
 * absolute URLs on the site's own domain are.
 */
export function checkAssets(pages: readonly PageInfo[], builtFiles: ReadonlySet<string>, siteUrl: string): Finding[] {
  const findings: Finding[] = [];
  const origin = new URL(siteUrl).origin;
  for (const page of pages) {
    for (const ref of new Set(page.assets)) {
      if (/^data:/i.test(ref)) continue;
      const url = new URL(ref, new URL(page.path, origin));
      if (url.origin !== origin) continue;
      const path = decodeURIComponent(url.pathname);
      if (!builtFiles.has(path)) {
        findings.push({ level: 'error', rule: 'missing-asset', message: `${page.path}: "${ref}" is not in the build` });
      }
    }
  }
  return findings;
}

/** Titles and descriptions of content pages: present, within limits, unique. */
export function checkMetadata(pages: readonly PageInfo[], siteUrl: string): Finding[] {
  const findings: Finding[] = [];
  const error = (rule: string, message: string) => findings.push({ level: 'error', rule, message });

  for (const page of pages) {
    const { path, title, description, canonical } = page;
    if (!title) error('title-missing', `${path}: no <title>`);
    else if (textLength(title) > LIMITS.titleMax)
      error('title-length', `${path}: title has ${textLength(title)} characters (max ${LIMITS.titleMax}): "${title}"`);

    if (!description) error('description-missing', `${path}: no meta description`);
    else {
      const length = textLength(description);
      if (length < LIMITS.descriptionMin || length > LIMITS.descriptionMax)
        error(
          'description-length',
          `${path}: description has ${length} characters (expected ${LIMITS.descriptionMin}–${LIMITS.descriptionMax})`,
        );
    }

    const expectedCanonical = new URL(path, siteUrl).href;
    if (canonical !== expectedCanonical)
      error('canonical', `${path}: canonical is ${canonical ?? 'missing'}, expected ${expectedCanonical}`);
  }

  for (const field of ['title', 'description'] as const) {
    const byValue = new Map<string, string[]>();
    for (const page of pages) {
      const value = page[field];
      if (value) byValue.set(value, [...(byValue.get(value) ?? []), page.path]);
    }
    for (const [value, paths] of byValue)
      if (paths.length > 1) error(`${field}-duplicate`, `Same ${field} on ${paths.join(', ')}: "${value}"`);
  }

  return findings;
}

export interface LinkContext {
  /** URL paths of every built HTML page. */
  builtPages: ReadonlySet<string>;
  /** URL paths of every other built file ("/robots.txt", "/_astro/x.css"). */
  builtFiles: ReadonlySet<string>;
  /** Whether a missing page is a registered page that is simply not built yet. */
  isPlanned: (path: string) => boolean;
  siteUrl: string;
}

/**
 * Internal links must point to built pages or files. Links to registered
 * pages that are not built yet are warnings (one per target, listing the
 * pages that link to it); any other broken link is an error.
 */
export function checkLinks(pages: readonly PageInfo[], context: LinkContext): Finding[] {
  const findings: Finding[] = [];
  const planned = new Map<string, Set<string>>();
  const origin = new URL(context.siteUrl).origin;

  for (const page of pages) {
    for (const href of page.links) {
      if (href.startsWith('#')) {
        const id = decodeURIComponent(href.slice(1));
        if (id && !page.ids.includes(id))
          findings.push({ level: 'error', rule: 'link-fragment', message: `${page.path}: link to #${id}, but no element has that id` });
        continue;
      }

      let url: URL;
      try {
        url = new URL(href, new URL(page.path, origin));
      } catch {
        findings.push({ level: 'error', rule: 'link-invalid', message: `${page.path}: invalid link "${href}"` });
        continue;
      }
      if (url.origin !== origin || !/^https?:$/.test(url.protocol)) continue; // external, mailto:, tel:

      const target = decodeURIComponent(url.pathname);
      const isFile = /\.[a-z0-9]+$/i.test(target);
      if (!isFile && !target.endsWith('/')) {
        findings.push({ level: 'error', rule: 'link-trailing-slash', message: `${page.path}: link to ${target} must end with "/"` });
        continue;
      }
      if (isFile ? context.builtFiles.has(target) || context.builtPages.has(target) : context.builtPages.has(target)) continue;

      if (!isFile && context.isPlanned(target)) planned.set(target, (planned.get(target) ?? new Set()).add(page.path));
      else findings.push({ level: 'error', rule: 'link-broken', message: `${page.path}: link to ${target}, which does not exist` });
    }
  }

  for (const [target, sources] of [...planned].sort(([a], [b]) => a.localeCompare(b)))
    findings.push({
      level: 'warning',
      rule: 'link-planned',
      message: `${target} is not built yet (linked from ${[...sources].join(', ')})`,
    });

  return findings;
}

export interface ImageSize {
  width: number;
  height: number;
}

/** Width and height from a PNG file's IHDR header, or null if not a PNG. */
export function pngSize(bytes: Uint8Array): ImageSize | null {
  const signature = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
  if (bytes.length < 24 || signature.some((byte, index) => bytes[index] !== byte)) return null;
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  return { width: view.getUint32(16), height: view.getUint32(20) };
}

export interface SocialImageContext {
  /** URL paths of every built non-HTML file. */
  builtFiles: ReadonlySet<string>;
  /** Real size of a built image file (by URL path), or null if unknown. */
  imageSize: (path: string) => ImageSize | null;
  siteUrl: string;
}

/**
 * Every page has a social sharing image: an absolute URL on the site that
 * points to a file in the build, the same for Open Graph and Twitter, with
 * og:image:width/height matching the real image size.
 */
export function checkSocialImages(pages: readonly PageInfo[], context: SocialImageContext): Finding[] {
  const findings: Finding[] = [];
  const error = (message: string) => findings.push({ level: 'error', rule: 'og-image', message });
  const origin = new URL(context.siteUrl).origin;

  for (const page of pages) {
    const { path, ogImage, twitterImage, ogImageWidth, ogImageHeight } = page;
    if (!ogImage) {
      error(`${path}: no og:image`);
      continue;
    }
    if (twitterImage !== ogImage) error(`${path}: twitter:image (${twitterImage ?? 'missing'}) differs from og:image`);

    let url: URL;
    try {
      url = new URL(ogImage);
    } catch {
      error(`${path}: og:image must be an absolute URL, got "${ogImage}"`);
      continue;
    }
    if (url.origin !== origin) {
      error(`${path}: og:image is not on ${origin}: ${ogImage}`);
      continue;
    }
    const file = decodeURIComponent(url.pathname);
    if (!context.builtFiles.has(file)) {
      error(`${path}: og:image ${file} is not in the build`);
      continue;
    }
    const size = context.imageSize(file);
    if (size && (ogImageWidth !== String(size.width) || ogImageHeight !== String(size.height)))
      error(
        `${path}: og:image is ${size.width}×${size.height}, but declared as ${ogImageWidth ?? '?'}×${ogImageHeight ?? '?'}`,
      );
  }
  return findings;
}

/** Every built page must be in the page registry, unless it is a known utility page. */
export function checkRegistry(
  builtPages: Iterable<string>,
  isRegistered: (path: string) => boolean,
  utilityPages: ReadonlySet<string>,
): Finding[] {
  return [...builtPages]
    .filter((path) => !utilityPages.has(path) && !isRegistered(path))
    .map((path) => ({
      level: 'error' as const,
      rule: 'registry',
      message: `${path} is built but missing from the page registry (src/data/pages.ts)`,
    }));
}

export interface IndexingContext {
  mode: 'staging' | 'production';
  /** Every built HTML page. */
  pages: readonly PageInfo[];
  /** Paths of pages meant for search engines (registered and built). */
  contentPaths: ReadonlySet<string>;
  /** Contents of dist/robots.txt, or null when it is missing. */
  robotsTxt: string | null;
  expectedRobotsTxt: string;
  /** Names of sitemap*.xml files in dist/. */
  sitemapFiles: readonly string[];
  /** <loc> URL paths from the sitemap files. */
  sitemapPaths: readonly string[];
}

/**
 * Staging: every page noindex, robots.txt blocks crawling, no sitemap.
 * Production: content pages indexable, utility pages noindex, robots.txt
 * allows crawling and names the sitemap, which lists exactly the content pages.
 */
export function checkIndexing(context: IndexingContext): Finding[] {
  const findings: Finding[] = [];
  const error = (rule: string, message: string) => findings.push({ level: 'error', rule, message });
  const isNoindex = (page: PageInfo) => /\bnoindex\b/i.test(page.robots ?? '');

  if (context.robotsTxt === null) error('robots-txt', 'robots.txt is missing');
  else if (context.robotsTxt !== context.expectedRobotsTxt)
    error('robots-txt', `robots.txt does not match the ${context.mode} output of src/config/indexing.ts`);

  if (context.mode === 'staging') {
    for (const page of context.pages) {
      if (!isNoindex(page)) error('staging-noindex', `${page.path}: staging page without noindex (robots: ${page.robots ?? 'missing'})`);
      if (page.hasSitemapLink) error('staging-sitemap', `${page.path}: staging page links to a sitemap`);
    }
    if (context.sitemapFiles.length > 0) error('staging-sitemap', `staging build contains ${context.sitemapFiles.join(', ')}`);
    return findings;
  }

  for (const page of context.pages) {
    const shouldIndex = context.contentPaths.has(page.path);
    if (shouldIndex && isNoindex(page)) error('production-noindex', `${page.path}: content page is noindex`);
    if (!shouldIndex && !isNoindex(page)) error('production-noindex', `${page.path}: utility page is indexable`);
  }
  if (!context.sitemapFiles.includes('sitemap-index.xml')) error('production-sitemap', 'sitemap-index.xml is missing');
  const listed = new Set(context.sitemapPaths);
  for (const path of context.contentPaths)
    if (!listed.has(path)) error('production-sitemap', `${path}: content page missing from the sitemap`);
  for (const path of listed)
    if (!context.contentPaths.has(path)) error('production-sitemap', `${path}: listed in the sitemap but not a content page`);

  return findings;
}
