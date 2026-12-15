/**
 * Post-build SEO check over dist/ – run automatically by `npm run build`,
 * or on its own with `npm run check:seo` after a build.
 *
 * Fails (exit code 1) on:
 *   - staging/production indexing mismatches (noindex, robots.txt, sitemap),
 *   - missing, too long/short or duplicate titles and descriptions,
 *     and wrong canonicals on content pages,
 *   - broken internal links and #fragment links,
 *   - a missing or broken social sharing image (og:image / twitter:image),
 *   - missing assets: images (src/srcset), scripts, stylesheets, icons,
 *   - built pages missing from the page registry.
 * Only reports (does not fail): links to registered pages not built yet.
 *
 * Runs in plain Node 24 (TypeScript type stripping); no dependencies.
 */
import { readdirSync, readFileSync, existsSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

import { INDEXING_MODE, robotsTxt } from '../src/config/indexing.ts';
import { isRegisteredPath } from '../src/data/pages.ts';
import { SITE } from '../src/data/site.ts';
import {
  checkAssets,
  checkIndexing,
  checkLinks,
  checkMetadata,
  checkRegistry,
  checkSocialImages,
  htmlFileToPath,
  parsePage,
  pngSize,
  type Finding,
} from '../src/lib/seo-checks.ts';

/** Built pages that are not content: never indexed, not in the registry. */
const UTILITY_PAGES: ReadonlySet<string> = new Set(['/404.html', '/styleguide/']);

const dist = fileURLToPath(new URL('../dist/', import.meta.url));
if (!existsSync(dist)) {
  console.error('SEO check: dist/ not found – run the build first.');
  process.exit(1);
}

const files = readdirSync(dist, { recursive: true, withFileTypes: true })
  .filter((entry) => entry.isFile())
  .map((entry) => relative(dist, join(entry.parentPath, entry.name)).split(sep).join('/'));

const htmlFiles = files.filter((file) => file.endsWith('.html'));
const pages = htmlFiles.map((file) => parsePage(readFileSync(join(dist, file), 'utf8'), htmlFileToPath(file)));
const builtPages = new Set(pages.map((page) => page.path));
const builtFiles = new Set(files.filter((file) => !file.endsWith('.html')).map((file) => `/${file}`));
const contentPages = pages.filter((page) => !UTILITY_PAGES.has(page.path) && isRegisteredPath(page.path));

const sitemapFiles = files.filter((file) => /^sitemap.*\.xml$/.test(file));
const sitemapPaths = sitemapFiles
  .filter((file) => file !== 'sitemap-index.xml')
  .flatMap((file) => [...readFileSync(join(dist, file), 'utf8').matchAll(/<loc>([^<]+)<\/loc>/g)])
  .map((match) => new URL(match[1] ?? '', SITE.url).pathname);
const robotsFile = join(dist, 'robots.txt');

const findings: Finding[] = [
  ...checkIndexing({
    mode: INDEXING_MODE,
    pages,
    contentPaths: new Set(contentPages.map((page) => page.path)),
    robotsTxt: existsSync(robotsFile) ? readFileSync(robotsFile, 'utf8') : null,
    expectedRobotsTxt: robotsTxt(INDEXING_MODE, SITE.url),
    sitemapFiles,
    sitemapPaths,
  }),
  ...checkRegistry(builtPages, isRegisteredPath, UTILITY_PAGES),
  ...checkMetadata(contentPages, SITE.url),
  ...checkAssets(pages, builtFiles, SITE.url),
  ...checkLinks(pages, { builtPages, builtFiles, isPlanned: isRegisteredPath, siteUrl: SITE.url }),
  ...checkSocialImages(pages, {
    builtFiles,
    imageSize: (path) => pngSize(readFileSync(join(dist, path.slice(1)))),
    siteUrl: SITE.url,
  }),
];

const errors = findings.filter((finding) => finding.level === 'error');
const warnings = findings.filter((finding) => finding.level === 'warning');

console.log(`\nSEO check (${INDEXING_MODE}): ${pages.length} pages, ${contentPages.length} content pages`);
if (warnings.length > 0) {
  console.log(`\n  Planned pages not built yet (${warnings.length}) – reported only:`);
  for (const finding of warnings) console.log(`    · ${finding.message}`);
}
if (errors.length > 0) {
  console.error(`\n  Errors (${errors.length}):`);
  for (const finding of errors) console.error(`    ✗ [${finding.rule}] ${finding.message}`);
  console.error('');
  process.exit(1);
}
console.log('\n  ✓ No errors.\n');
