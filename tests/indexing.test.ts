import { test } from 'node:test';
import assert from 'node:assert/strict';

import { resolveIndexingMode, robotsTxt } from '../src/config/indexing.ts';

test('staging is the default', () => {
  for (const value of [undefined, '', '  ', 'staging', 'STAGING']) {
    assert.equal(resolveIndexingMode(value, false), 'staging');
    assert.equal(resolveIndexingMode(value, true), 'staging');
  }
});

test('production needs both the env var and LAUNCH_APPROVED', () => {
  assert.equal(resolveIndexingMode('production', true), 'production');
  assert.equal(resolveIndexingMode(' Production ', true), 'production');
  assert.throws(() => resolveIndexingMode('production', false), /LAUNCH_APPROVED is false/);
});

test('unknown values fail instead of falling back silently', () => {
  assert.throws(() => resolveIndexingMode('prod', true), /Unknown SITE_INDEXING value/);
  assert.throws(() => resolveIndexingMode('true', false), /Unknown SITE_INDEXING value/);
});

test('staging robots.txt blocks all crawling and names no sitemap', () => {
  const txt = robotsTxt('staging', 'https://drukujswiat.pl');
  assert.match(txt, /^User-agent: \*\nDisallow: \/$/m);
  assert.doesNotMatch(txt, /Allow: \/|Sitemap:/);
});

test('production robots.txt allows crawling and names the sitemap', () => {
  assert.equal(
    robotsTxt('production', 'https://drukujswiat.pl'),
    'User-agent: *\nAllow: /\n\nSitemap: https://drukujswiat.pl/sitemap-index.xml\n',
  );
});
