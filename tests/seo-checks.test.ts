import { test } from 'node:test';
import assert from 'node:assert/strict';

import {
  checkAssets,
  checkIndexing,
  checkLinks,
  checkMetadata,
  checkRegistry,
  checkSocialImages,
  decodeEntities,
  htmlFileToPath,
  parsePage,
  pngSize,
  type PageInfo,
} from '../src/lib/seo-checks.ts';

const SITE = 'https://drukujswiat.pl';

function page(path: string, overrides: Partial<PageInfo> = {}): PageInfo {
  return {
    path,
    title: `Tytuł strony ${path}`,
    description: `Opis strony ${path} – wystarczająco długi, żeby zmieścić się w zalecanym zakresie znaków.`,
    robots: 'noindex, nofollow',
    canonical: new URL(path, SITE).href,
    hasSitemapLink: false,
    ogImage: `${SITE}/og/obraz.png`,
    ogImageWidth: '1200',
    ogImageHeight: '630',
    twitterImage: `${SITE}/og/obraz.png`,
    links: [],
    ids: [],
    assets: [],
    ...overrides,
  };
}
const rules = (findings: { rule: string }[]) => findings.map((finding) => finding.rule);

test('htmlFileToPath maps build files to URLs', () => {
  assert.equal(htmlFileToPath('index.html'), '/');
  assert.equal(htmlFileToPath('dla-firm/index.html'), '/dla-firm/');
  assert.equal(htmlFileToPath('404.html'), '/404.html');
});

test('parsePage reads metadata, links and ids, decoding entities', () => {
  const html = `<html><head><title>Druk &amp; ściana | DrukujŚwiat</title>
    <meta name="description" content="Opis &quot;cytat&quot;">
    <meta name="robots" content="noindex, nofollow">
    <link rel="canonical" href="https://drukujswiat.pl/">
    <link rel="sitemap" href="/sitemap-index.xml">
    <meta property="og:image" content="https://drukujswiat.pl/og/a.png">
    <meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">
    <meta name="twitter:image" content="https://drukujswiat.pl/og/a.png"></head>
    <body><a class="x" href="/dla-firm/">A</a><a href="#tresc">B</a><form method="post" action="/api/kontakt.php"></form><main id="tresc" data-id="nie"></main></body></html>`;
  const info = parsePage(html, '/');
  assert.equal(info.title, 'Druk & ściana | DrukujŚwiat');
  assert.equal(info.description, 'Opis "cytat"');
  assert.equal(info.robots, 'noindex, nofollow');
  assert.equal(info.canonical, 'https://drukujswiat.pl/');
  assert.equal(info.hasSitemapLink, true);
  assert.equal(info.ogImage, 'https://drukujswiat.pl/og/a.png');
  assert.equal(info.ogImageWidth, '1200');
  assert.equal(info.ogImageHeight, '630');
  assert.equal(info.twitterImage, 'https://drukujswiat.pl/og/a.png');
  assert.deepEqual(info.links, ['/dla-firm/', '#tresc', '/api/kontakt.php']);
  assert.deepEqual(info.ids, ['tresc']);
  assert.equal(decodeEntities('&#8211;&#x2013;'), '––');
});

test('metadata: valid pages pass', () => {
  assert.deepEqual(checkMetadata([page('/'), page('/dla-firm/')], SITE), []);
});

test('metadata: missing, too long, too short and duplicate values fail', () => {
  assert.deepEqual(rules(checkMetadata([page('/', { title: null, description: null })], SITE)), [
    'title-missing',
    'description-missing',
  ]);
  assert.deepEqual(rules(checkMetadata([page('/', { title: 'x'.repeat(61), description: 'za krótki' })], SITE)), [
    'title-length',
    'description-length',
  ]);
  assert.deepEqual(rules(checkMetadata([page('/', { title: 'ś'.repeat(60), description: 'd'.repeat(160) })], SITE)), []);
  const same = { title: 'Ten sam tytuł', description: 'd'.repeat(100) };
  assert.deepEqual(rules(checkMetadata([page('/', same), page('/o-nas/', same)], SITE)), [
    'title-duplicate',
    'description-duplicate',
  ]);
});

test('metadata: canonical must be the absolute URL of the page', () => {
  assert.deepEqual(rules(checkMetadata([page('/o-nas/', { canonical: 'https://drukujswiat.pl/' })], SITE)), ['canonical']);
  assert.deepEqual(rules(checkMetadata([page('/o-nas/', { canonical: null })], SITE)), ['canonical']);
});

test('links: built targets pass, planned pages warn, unknown targets fail', () => {
  const findings = checkLinks(
    [
      page('/', {
        links: [
          '/',
          '/robots.txt',
          'https://drukujswiat.pl/',
          'https://example.com/x',
          'mailto:a@b.pl',
          'tel:+48',
          '#main',
          '#',
          '/kontakt/',
          '/kontakt/#formularz',
          '/uslugi/',
          '/dla-firm',
          '#brak',
        ],
        ids: ['main'],
      }),
      page('/404.html', { links: ['/kontakt/'] }),
    ],
    {
      builtPages: new Set(['/', '/404.html']),
      builtFiles: new Set(['/robots.txt']),
      isPlanned: (path) => path === '/kontakt/',
      siteUrl: SITE,
    },
  );
  assert.deepEqual(
    findings.map(({ level, rule }) => `${level}:${rule}`),
    ['error:link-broken', 'error:link-trailing-slash', 'error:link-fragment', 'warning:link-planned'],
  );
  assert.match(findings[3]?.message ?? '', /^\/kontakt\/ is not built yet \(linked from \/, \/404\.html\)$/);
});

test('registry: unregistered built pages fail, utility pages are allowed', () => {
  const isRegistered = (path: string) => path === '/';
  const utility = new Set(['/404.html']);
  assert.deepEqual(checkRegistry(['/', '/404.html'], isRegistered, utility), []);
  assert.deepEqual(rules(checkRegistry(['/', '/nowa/'], isRegistered, utility)), ['registry']);
});

const STAGING_ROBOTS = 'User-agent: *\nDisallow: /\n';
const PROD_ROBOTS = 'User-agent: *\nAllow: /\n\nSitemap: https://drukujswiat.pl/sitemap-index.xml\n';

test('indexing (staging): passes when everything is noindex and blocked', () => {
  const context = {
    mode: 'staging' as const,
    pages: [page('/'), page('/404.html')],
    contentPaths: new Set(['/']),
    robotsTxt: STAGING_ROBOTS,
    expectedRobotsTxt: STAGING_ROBOTS,
    sitemapFiles: [],
    sitemapPaths: [],
  };
  assert.deepEqual(checkIndexing(context), []);
  assert.deepEqual(
    rules(
      checkIndexing({
        ...context,
        pages: [page('/', { robots: 'index, follow', hasSitemapLink: true })],
        robotsTxt: PROD_ROBOTS,
        sitemapFiles: ['sitemap-index.xml'],
      }),
    ),
    ['robots-txt', 'staging-noindex', 'staging-sitemap', 'staging-sitemap'],
  );
  assert.deepEqual(rules(checkIndexing({ ...context, robotsTxt: null })), ['robots-txt']);
});

test('indexing (production): content indexable, utility noindex, sitemap exact', () => {
  const context = {
    mode: 'production' as const,
    pages: [page('/', { robots: 'index, follow' }), page('/404.html')],
    contentPaths: new Set(['/']),
    robotsTxt: PROD_ROBOTS,
    expectedRobotsTxt: PROD_ROBOTS,
    sitemapFiles: ['sitemap-index.xml', 'sitemap-0.xml'],
    sitemapPaths: ['/'],
  };
  assert.deepEqual(checkIndexing(context), []);
  assert.deepEqual(
    rules(
      checkIndexing({
        ...context,
        pages: [page('/'), page('/404.html', { robots: 'index, follow' })],
        sitemapFiles: [],
        sitemapPaths: ['/404.html'],
      }),
    ),
    ['production-noindex', 'production-noindex', 'production-sitemap', 'production-sitemap', 'production-sitemap'],
  );
});

test('pngSize reads the IHDR header and rejects other files', () => {
  const png = new Uint8Array(24);
  png.set([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
  new DataView(png.buffer).setUint32(16, 1200);
  new DataView(png.buffer).setUint32(20, 630);
  assert.deepEqual(pngSize(png), { width: 1200, height: 630 });
  assert.equal(pngSize(new Uint8Array(24)), null);
  assert.equal(pngSize(new Uint8Array(4)), null);
});

test('social images: must exist in the build, match Twitter and declare the real size', () => {
  const context = {
    builtFiles: new Set(['/og/obraz.png']),
    imageSize: () => ({ width: 1200, height: 630 }),
    siteUrl: SITE,
  };
  assert.deepEqual(checkSocialImages([page('/'), page('/404.html')], context), []);
  const messages = checkSocialImages(
    [
      page('/a/', { ogImage: null }),
      page('/b/', { twitterImage: null }),
      page('/c/', { ogImage: '/og/obraz.png', twitterImage: '/og/obraz.png' }),
      page('/d/', { ogImage: 'https://example.com/x.png', twitterImage: 'https://example.com/x.png' }),
      page('/e/', { ogImage: `${SITE}/og/brak.png`, twitterImage: `${SITE}/og/brak.png` }),
      page('/f/', { ogImageWidth: '1000' }),
    ],
    context,
  ).map((finding) => finding.message);
  assert.equal(messages.length, 6);
  assert.match(messages[0] ?? '', /^\/a\/: no og:image/);
  assert.match(messages[1] ?? '', /^\/b\/: twitter:image \(missing\) differs/);
  assert.match(messages[2] ?? '', /^\/c\/: og:image must be an absolute URL/);
  assert.match(messages[3] ?? '', /^\/d\/: og:image is not on https:\/\/drukujswiat\.pl/);
  assert.match(messages[4] ?? '', /^\/e\/: og:image \/og\/brak\.png is not in the build/);
  assert.match(messages[5] ?? '', /^\/f\/: og:image is 1200×630, but declared as 1000×630/);
});

test('assets: parsePage collects img, srcset, script, stylesheet and icon references', () => {
  const html =
    '<link rel="stylesheet" href="/_astro/a.css"><link rel="icon" href="/favicon.svg"><link rel="canonical" href="/x/">' +
    '<script type="module" src="/_astro/m.js"></script><img src="/_astro/i.jpg" srcset="/_astro/i-480.jpg 480w, /_astro/i-960.jpg 960w">' +
    '<source srcset="/_astro/i.avif 1x" type="image/avif"><img src="data:image/gif;base64,R0lGOD">';
  assert.deepEqual(parsePage(html, '/').assets.sort(), [
    '/_astro/a.css',
    '/_astro/i-480.jpg',
    '/_astro/i-960.jpg',
    '/_astro/i.avif',
    '/_astro/i.jpg',
    '/_astro/m.js',
    '/favicon.svg',
    'data:image/gif;base64,R0lGOD',
  ]);
});

test('assets: missing local files fail; external and data URLs are ignored', () => {
  const built = new Set(['/_astro/i.jpg', '/favicon.svg']);
  const ok = page('/a/', { assets: ['/_astro/i.jpg', `${SITE}/favicon.svg`, 'https://cdn.example.com/x.js', 'data:image/png;base64,AA'] });
  assert.deepEqual(checkAssets([ok], built, SITE), []);
  const broken = page('/b/', { assets: ['/_astro/missing.jpg', '../favicon.svg', 'brak.png'] });
  assert.deepEqual(rules(checkAssets([broken], built, SITE)), ['missing-asset', 'missing-asset']);
});
