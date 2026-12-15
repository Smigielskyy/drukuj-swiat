import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';

import {
  PORTRAIT_FRAME_RATIO,
  centreCrop,
  frameRatioForOpening,
  matOpeningRatio,
} from '../src/lib/portfolio.ts';

/*
 * Portfolio data (src/content/projects/<slug>/project.json). The collection
 * schema in src/content.config.ts validates the shape at build time; these
 * tests guard the rules around it: every supplied photo is published exactly
 * once, the copies are byte-identical to the supplied files, and nothing is
 * stated that DrukujŚwiat has not confirmed.
 */

const ROOT = 'src/content/projects';
const IMAGE = /\.(jpe?g|png|webp|avif)$/i;
/** Files supplied by DrukujŚwiat for the portfolio (all must be published). */
const SUPPLIED = [...Array.from({ length: 18 }, (_, i) => `${i + 1}.jpg`).filter((f) => f !== '8.jpg'), '8.webp'];

interface Photo {
  src: string;
  sourceFile: string;
  sha256: string;
  alt: string;
  inProgress: boolean;
  thumbnail: { frame: 'portrait' | 'wide'; fit: 'cover' | 'contain' };
}
interface Project {
  slug: string;
  title: string;
  order: number;
  detailPage: boolean;
  facts: Record<string, string | null>;
  photos: Photo[];
}

const folders = readdirSync(ROOT).filter((name) => statSync(join(ROOT, name)).isDirectory());
const projects: Project[] = folders.map((slug) => ({
  slug,
  ...(JSON.parse(readFileSync(join(ROOT, slug, 'project.json'), 'utf8')) as Omit<Project, 'slug'>),
}));
const photos = projects.flatMap((project) => project.photos.map((photo) => ({ project, photo })));

test('every supplied photograph is in the portfolio exactly once', () => {
  const sources = photos.map(({ photo }) => photo.sourceFile).sort();
  assert.deepEqual(sources, [...SUPPLIED].sort());
});

test('every image file in a project folder is used, and every referenced file exists', () => {
  for (const slug of folders) {
    const files = readdirSync(join(ROOT, slug)).filter((file) => IMAGE.test(file)).sort();
    const referenced = projects
      .find((project) => project.slug === slug)!
      .photos.map((photo) => photo.src.replace(/^\.\//, ''))
      .sort();
    assert.deepEqual(referenced, files, slug);
  }
});

test('the photos in the repository are byte-identical to the supplied originals', () => {
  for (const { project, photo } of photos) {
    const bytes = readFileSync(join(ROOT, project.slug, photo.src));
    assert.equal(createHash('sha256').update(bytes).digest('hex'), photo.sha256, `${project.slug}/${photo.src}`);
  }
});

test('no illustrative image (visualisation or downloaded photo) is used as a project photo', () => {
  for (const { photo } of photos) assert.doesNotMatch(photo.src, /concept|incoming/i);
  // Compare content too: an illustrative file copied in under another name is caught.
  const illustrative = new Set(
    readdirSync('src/assets/images/concepts')
      .filter((file) => IMAGE.test(file))
      .map((file) => createHash('sha256').update(readFileSync(join('src/assets/images/concepts', file))).digest('hex')),
  );
  for (const { project, photo } of photos) assert.ok(!illustrative.has(photo.sha256), `${project.slug}/${photo.src}`);
});

test('project slugs are clean URL segments and the mosaic order is 1…n without gaps', () => {
  for (const { slug } of projects) assert.match(slug, /^[a-z0-9]+(-[a-z0-9]+)*$/);
  const orders = projects.map((project) => project.order).sort((a, b) => a - b);
  assert.deepEqual(orders, Array.from({ length: projects.length }, (_, i) => i + 1));
});

test('a project page exists only for confirmed multi-photo projects', () => {
  const withPage = projects.filter((project) => project.detailPage).map((project) => project.slug);
  assert.deepEqual(withPage, ['szkic-nadrzecznej-starowki']);
  for (const project of projects) {
    if (project.detailPage) assert.ok(project.photos.length > 1, project.slug);
  }
});

test('unconfirmed facts stay unknown (null), never placeholder text', () => {
  for (const project of projects) {
    assert.deepEqual(Object.keys(project.facts).sort(), ['client', 'date', 'dimensions', 'location', 'projectType']);
    for (const value of Object.values(project.facts)) {
      assert.ok(value === null || value.trim().length > 0, project.slug);
    }
  }
});

test('photos taken while printing are labelled and never described as finished', () => {
  const inProgress = photos.filter(({ photo }) => photo.inProgress).map(({ photo }) => photo.sourceFile).sort();
  assert.deepEqual(inProgress, ['13.jpg', '4.jpg']);
  for (const { project, photo } of photos) {
    if (!photo.inProgress) continue;
    assert.match(photo.alt, /w trakcie druku/i);
    assert.doesNotMatch(`${project.title} ${photo.alt}`, /gotow|ukończ|zakończ|finished|completed/i);
  }
});

test('alt texts are unique, descriptive and do not start with "Zdjęcie"/"Obraz"', () => {
  const alts = photos.map(({ photo }) => photo.alt);
  assert.equal(new Set(alts).size, alts.length);
  for (const alt of alts) {
    assert.ok(alt.length >= 30 && alt.length <= 200, alt);
    assert.doesNotMatch(alt, /^(zdjęcie|obraz|image|img)/i);
  }
});

test('mat geometry: the opening of a 4:5 mat with 6% padding, and its inverse', () => {
  assert.ok(Math.abs(matOpeningRatio(PORTRAIT_FRAME_RATIO) - 0.88 / 1.13) < 1e-9);
  for (const ratio of [0.46, 0.75, 1, 4 / 3, 1.5, 2.4]) {
    assert.ok(Math.abs(matOpeningRatio(frameRatioForOpening(ratio)) - ratio) < 1e-9, String(ratio));
  }
});

test('centreCrop keeps the largest centred box of the requested ratio', () => {
  assert.deepEqual(centreCrop(1500, 2000, 0.75), { x: 0, y: 0, width: 1500, height: 2000 });
  assert.deepEqual(centreCrop(2000, 1000, 1), { x: 500, y: 0, width: 1000, height: 1000 });
  assert.deepEqual(centreCrop(1000, 2000, 1), { x: 0, y: 500, width: 1000, height: 1000 });
});

test('the cropped thumbnail of the letterboxed screenshot contains no black bars', () => {
  // Supplied file 8.webp: 920×2000, picture content in rows 386–1613, black bars above and below.
  const crop = centreCrop(920, 2000, matOpeningRatio(PORTRAIT_FRAME_RATIO));
  assert.ok(crop.y >= 386, `top ${crop.y}`);
  assert.ok(crop.y + crop.height - 1 <= 1613, `bottom ${crop.y + crop.height - 1}`);
  const screenshot = photos.find(({ photo }) => photo.sourceFile === '8.webp')!.photo;
  assert.deepEqual(screenshot.thumbnail, { frame: 'portrait', fit: 'cover' });
});

test('crops never cut wide prints or edge-to-edge lettering', () => {
  const uncropped = photos
    .filter(({ photo }) => photo.thumbnail.frame === 'wide' || photo.thumbnail.fit === 'contain')
    .map(({ photo }) => photo.sourceFile)
    .sort();
  assert.deepEqual(uncropped, ['1.jpg', '15.jpg', '2.jpg', '7.jpg']);
});
