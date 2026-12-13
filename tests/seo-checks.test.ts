import { test } from 'node:test';
import assert from 'node:assert/strict';

import {
  checkIndexing,
  checkLinks,
  checkMetadata,
  checkRegistry,
  decodeEntities,
  htmlFileToPath,
  parsePage,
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
    links: [],
    ids: [],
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
    <link rel="sitemap" href="/sitemap-index.xml"></head>
    <body><a class="x" href="/dla-firm/">A</a><a href="#tresc">B</a><main id="tresc" data-id="nie"></main></body></html>`;
  const info = parsePage(html, '/');
  assert.equal(info.title, 'Druk & ściana | DrukujŚwiat');
  assert.equal(info.description, 'Opis "cytat"');
  assert.equal(info.robots, 'noindex, nofollow');
  assert.equal(info.canonical, 'https://drukujswiat.pl/');
  assert.equal(info.hasSitemapLink, true);
  assert.deepEqual(info.links, ['/dla-firm/', '#tresc']);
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
