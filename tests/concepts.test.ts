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
const slotBlocks = [...source.matchAll(/^  (\w+): \{\n([\s\S]*?)^  \},$/gm)].map((m) => ({ slot: m[1] ?? '', body: m[2] ?? '' }));
// Literal alt texts: in slots and in the shared ALT table (one text per picture).
const alts = [...source.matchAll(/^\s+(?:alt|\w+): '(Wizualizacja: [^']+)'/gm)].map((m) => m[1] ?? '');

test('concepts: every imported file exists in src/assets/images/concepts/', () => {
  assert.ok(files.length > 0);
  for (const file of files) {
    assert.ok(existsSync(new URL(`../src/assets/images/concepts/${file}`, import.meta.url)), file);
    assert.match(file, /-concept\.jpg$/, `${file} keeps the concept naming`);
  }
});

test('concepts: one alt text per picture, each marked as a visualisation', () => {
  assert.equal(alts.length, files.length, 'every imported picture has exactly one alt text');
  assert.equal(new Set(alts).size, alts.length);
  for (const block of slotBlocks) assert.match(block.body, /alt: (?:'Wizualizacja: |ALT\.\w+,)/, block.slot);
});

test('concepts: all nine slots have a status; stand-ins say what they still need', () => {
  assert.deepEqual(
    slotBlocks.map((block) => block.slot).sort(),
    ['business', 'businessHero', 'businessVenue', 'hero', 'home', 'homeHero', 'homeKids', 'serviceDetail', 'serviceHero'],
  );
  for (const { slot, body } of slotBlocks) {
    const status = /^\s+status: '([\w-]+)',$/m.exec(body)?.[1];
    assert.ok(['final', 'preview', 'stand-in'].includes(status ?? ''), `${slot}: ${status}`);
    assert.equal(/^\s+needed: '/m.test(body), status === 'stand-in', `${slot}: \`needed\` only and always on stand-ins`);
  }
  assert.doesNotMatch(source, /placeholder/i, 'no labelled placeholders left');
});

test('concepts: pages use the registry, not direct concept imports', () => {
  for (const page of ['pages/index.astro', 'pages/druk-scienny.astro', 'pages/dla-firm.astro', 'pages/dla-domu.astro', 'components/sections/home/HomeHero.astro']) {
    const text = readFileSync(new URL(`../src/${page}`, import.meta.url), 'utf8');
    assert.doesNotMatch(text, /^import \w+ from '@\/assets\/images\/concepts\//m, page);
  }
});
