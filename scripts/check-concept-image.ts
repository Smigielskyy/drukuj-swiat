/**
 * Checks a delivered concept image before it replaces a placeholder:
 * format, size against the slot's minimum and recommended size, colour space,
 * and writes previews of the crops the site uses.
 *
 *   node scripts/check-concept-image.ts <slot> <file> [previewDir]
 *   node scripts/check-concept-image.ts hero ~/incoming/hero.jpg /tmp/previews
 *
 * Slots and sizes: docs/visual-assets.md. Uses sharp, which Astro already
 * installs for its image pipeline (no extra dependency).
 */
import { mkdirSync } from 'node:fs';
import { statSync } from 'node:fs';
import { basename, join } from 'node:path';
import sharp from 'sharp';

interface Slot {
  file: string;
  recommended: [number, number];
  minimum: [number, number];
  /** Frame ratios (width / height) the site crops this image to. */
  crops: Record<string, number>;
}

const SLOTS: Record<string, Slot> = {
  hero: {
    file: 'hero-concept.jpg',
    recommended: [3840, 2400],
    minimum: [3200, 2000],
    crops: { 'phone-4x5': 4 / 5, 'tablet-3x2': 3 / 2, 'desktop-21x9': 21 / 9, 'w1920': 1920 / 704, 'w2560': 2560 / 704 },
  },
  heroMobile: { file: 'hero-concept-mobile.jpg', recommended: [1600, 2000], minimum: [1290, 1612], crops: { 'phone-4x5': 4 / 5 } },
  business: { file: 'business-concept.jpg', recommended: [2000, 2500], minimum: [1800, 2250], crops: { '4x5': 4 / 5, 'tablet-4x3': 4 / 3 } },
  home: { file: 'home-concept.jpg', recommended: [2000, 2500], minimum: [1800, 2250], crops: { '4x5': 4 / 5, 'tablet-4x3': 4 / 3 } },
  serviceHero: { file: 'service-hero-concept.jpg', recommended: [2400, 1600], minimum: [2000, 1334], crops: { '4x3': 4 / 3, '3x2': 3 / 2 } },
  serviceDetail: {
    file: 'service-detail-concept.jpg',
    recommended: [2000, 2500],
    minimum: [1800, 2250],
    crops: { '4x3': 4 / 3, '3x2': 3 / 2, '4x5': 4 / 5 },
  },
  businessHero: {
    file: 'business-hero-concept.jpg',
    recommended: [2560, 1600],
    minimum: [2280, 1425],
    crops: { '4x3': 4 / 3, '16x9': 16 / 9, '21x9': 21 / 9 },
  },
  businessIdentity: { file: 'business-identity-photo.jpg', recommended: [2000, 2500], minimum: [1800, 2250], crops: { '4x5': 4 / 5 } },
  businessVenue: { file: 'business-venue-photo.jpg', recommended: [2000, 2500], minimum: [1800, 2250], crops: { '4x5': 4 / 5 } },
  homeHero: { file: 'home-hero-concept.jpg', recommended: [2400, 1600], minimum: [2000, 1334], crops: { '4x3': 4 / 3, '3x2': 3 / 2 } },
  homeKids: { file: 'home-kids-concept.jpg', recommended: [2000, 2500], minimum: [1800, 2250], crops: { '4x5': 4 / 5 } },
};

const [slotName, input, previewDir] = process.argv.slice(2);
const slot = slotName ? SLOTS[slotName] : undefined;
if (!slot || !input) {
  console.error(`Usage: node scripts/check-concept-image.ts <${Object.keys(SLOTS).join('|')}> <file> [previewDir]`);
  process.exit(2);
}

const meta = await sharp(input).metadata();
const width = meta.width ?? 0;
const height = meta.height ?? 0;
const problems: string[] = [];
if (meta.format !== 'jpeg') problems.push(`format is ${meta.format}, expected JPG`);
if (meta.space !== 'srgb') problems.push(`colour space is ${meta.space}, expected sRGB`);
// Profile descriptions may be UTF-16 ('mluc'), so drop NUL bytes before matching.
if (meta.icc && !/srgb/i.test(meta.icc.toString('latin1').replaceAll('\0', ''))) problems.push('embedded ICC profile is not sRGB');
if (width < slot.minimum[0] || height < slot.minimum[1]) {
  problems.push(`${width} × ${height} is below the minimum ${slot.minimum.join(' × ')}`);
}
const ratio = width / height;
const wanted = slot.recommended[0] / slot.recommended[1];
if (Math.abs(ratio - wanted) / wanted > 0.01) problems.push(`ratio ${ratio.toFixed(3)} differs from ${wanted.toFixed(3)}`);

console.log(`${basename(input)} → ${slot.file}`);
console.log(`  ${meta.format} ${width} × ${height}, ${meta.space}, ${(statSync(input).size / 1e6).toFixed(2)} MB`);
console.log(`  recommended ${slot.recommended.join(' × ')}, minimum ${slot.minimum.join(' × ')}`);
console.log(problems.length ? problems.map((p) => `  ✗ ${p}`).join('\n') : '  ✓ technical checks pass – now inspect it at 100 %');

if (previewDir) {
  mkdirSync(previewDir, { recursive: true });
  for (const [name, r] of Object.entries(slot.crops)) {
    const cw = ratio > r ? Math.round(height * r) : width;
    const ch = ratio > r ? height : Math.round(width / r);
    await sharp(input)
      .extract({ left: Math.floor((width - cw) / 2), top: Math.floor((height - ch) / 2), width: cw, height: ch })
      .resize({ width: Math.min(cw, 1400) })
      .jpeg({ quality: 85 })
      .toFile(join(previewDir, `${slotName}-${name}.jpg`));
  }
  console.log(`  crop previews (centred) in ${previewDir}`);
}

process.exit(problems.length ? 1 : 0);
