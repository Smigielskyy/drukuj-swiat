import { test } from 'node:test';
import assert from 'node:assert/strict';

import { PAGE_LIST, PAGES, UNPUBLISHED, isPublished, isRegisteredPath } from '../src/data/pages.ts';

test('every registered URL is a clean, unique path with a trailing slash', () => {
  const hrefs = PAGE_LIST.map((page) => page.href);
  assert.equal(new Set(hrefs).size, hrefs.length, 'duplicate href');
  for (const href of hrefs) assert.match(href, /^\/([a-z0-9-]+\/)*$/, href);
});

test('every page has a label, and labels are unique', () => {
  const labels = PAGE_LIST.map((page) => page.label);
  assert.ok(labels.every((label) => label.trim().length > 0));
  assert.equal(new Set(labels).size, labels.length, 'duplicate label');
});

test('the service hub lives at /druk-scienny/ and /uslugi/ is gone', () => {
  assert.equal(PAGES.services.href, '/druk-scienny/');
  assert.equal(isRegisteredPath('/uslugi/'), false);
});

test('isRegisteredPath accepts listed pages and pages nested under them', () => {
  assert.equal(isRegisteredPath('/'), true);
  assert.equal(isRegisteredPath('/dla-firm/'), true);
  assert.equal(isRegisteredPath('/realizacje/mural-biuro/'), true);
  assert.equal(isRegisteredPath('/styleguide/'), false);
  assert.equal(isRegisteredPath('/404.html'), false);
  assert.equal(isRegisteredPath('/nieznana/'), false, 'the homepage must not cover every path');
});

test('the service area page is registered and published', () => {
  assert.equal(PAGES.area.href, '/obszar-dzialania/');
  assert.equal(isPublished(PAGES.area), true);
});

test('only registered pages can be marked unpublished, and the privacy page stays hidden until it exists', () => {
  for (const href of UNPUBLISHED) assert.ok(isRegisteredPath(href), href);
  assert.equal(isPublished(PAGES.privacy), false);
  for (const key of ['home', 'services', 'business', 'residential', 'portfolio', 'about', 'contact'] as const) {
    assert.equal(isPublished(PAGES[key]), true, key);
  }
});
