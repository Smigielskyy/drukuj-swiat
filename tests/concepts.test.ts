/**
 * Concept-image registry (src/data/concepts.ts): every slot points to an
 * existing file in the concepts folder and has a unique alt text marked as a
 * visualisation. Read as text, because the module imports image files that
 * only Astro's build can load.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';

const source = readFileSync(new URL('../src/data/concepts.ts', import.meta.url), 'utf8');
const files = [...source.matchAll(/from '@\/assets\/images\/concepts\/([^']+)'/g)].map((m) => m[1] ?? '');
const alts = [...source.matchAll(/alt: '([^']+)'/g)].map((m) => m[1] ?? '');

test('concepts: every slot file exists in src/assets/images/concepts/', () => {
  assert.equal(files.length, 9);
  for (const file of files) {
    assert.ok(existsSync(new URL(`../src/assets/images/concepts/${file}`, import.meta.url)), file);
    assert.match(file, /-concept\.jpg$/, `${file} keeps the concept naming`);
  }
});

test('concepts: alt texts are unique and say they are visualisations', () => {
  assert.equal(alts.length, files.length);
  assert.equal(new Set(alts).size, alts.length);
  for (const alt of alts) assert.ok(alt.startsWith('Wizualizacja: '), alt);
});

test('concepts: every slot has a status; labelled placeholders are marked', () => {
  const statuses = [...source.matchAll(/^\s+status: '(\w+)',$/gm)].map((m) => m[1]);
  assert.equal(statuses.length, files.length);
  for (const status of statuses) assert.ok(['placeholder', 'preview', 'final'].includes(status ?? ''), status);
  assert.match(source, /if \(INDEXABLE && placeholders\.length > 0\)/, 'production guard present');
});

test('concepts: pages use the registry, not direct concept imports', () => {
  for (const page of ['pages/index.astro', 'pages/druk-scienny.astro', 'pages/dla-firm.astro', 'pages/dla-domu.astro', 'components/sections/home/HomeHero.astro']) {
    const text = readFileSync(new URL(`../src/${page}`, import.meta.url), 'utf8');
    assert.doesNotMatch(text, /^import \w+ from '@\/assets\/images\/concepts\//m, page);
  }
});
