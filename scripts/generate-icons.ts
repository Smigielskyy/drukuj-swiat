/**
 * Generates the browser icons in public/ from the brand's CMYK colour marks
 * (the same four process colours as PrintMarks.astro, arranged 2 × 2 on the
 * page colour). Run after changing the design:
 *
 *   node scripts/generate-icons.ts
 *
 * Output: favicon.svg, favicon.ico (16, 32, 48), favicon-32x32.png,
 * apple-touch-icon.png (180), icon-192.png, icon-512.png, site.webmanifest.
 * Uses sharp, which Astro already installs for its image pipeline.
 */
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

// Brand tokens (src/styles/global.css).
const CANVAS = '#f6f5f2';
const C = '#00aeef';
const M = '#ec008c';
const Y = '#ffe600';
const K = '#252525';

const out = (file: string): string => fileURLToPath(new URL(`../public/${file}`, import.meta.url));

/**
 * The mark on a square of `size` px: a 2 × 2 grid of squares (C M / Y K).
 * `pad` and `gap` in px; `radius` rounds the background tile (0 = full bleed,
 * for icons the platform masks itself).
 */
function svg(size: number, pad: number, gap: number, radius: number): string {
  const cell = (size - 2 * pad - gap) / 2;
  const a = pad;
  const b = pad + cell + gap;
  const rect = (x: number, y: number, fill: string): string =>
    `<rect x="${x}" y="${y}" width="${cell}" height="${cell}" fill="${fill}"/>`;
  return [
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${size} ${size}" width="${size}" height="${size}">`,
    `<rect width="${size}" height="${size}" rx="${radius}" fill="${CANVAS}"/>`,
    rect(a, a, C),
    rect(b, a, M),
    rect(a, b, Y),
    rect(b, b, K),
    '</svg>',
  ].join('');
}

// Pixel-aligned designs for the small sizes; proportional ones above.
const DESIGNS = {
  16: svg(16, 2, 2, 3), // 2 + 5 + 2 + 5 + 2
  32: svg(32, 5, 2, 6), // 5 + 10 + 2 + 10 + 5
  48: svg(48, 7, 4, 9), // 7 + 15 + 4 + 15 + 7
  touch: svg(180, 38, 8, 0), // iOS rounds the corners itself: opaque, full bleed
  app: svg(512, 128, 22, 0), // mark inside the maskable safe zone (central 80 %)
};

const png = (design: string, size: number): Promise<Buffer> =>
  sharp(Buffer.from(design), { density: 72 * (size / Number(/width="(\d+)"/.exec(design)?.[1] ?? size)) })
    .resize(size, size)
    .png({ compressionLevel: 9 })
    .toBuffer();

/** ICO container holding PNG images (supported by all current browsers and Windows). */
function ico(images: { size: number; data: Buffer }[]): Buffer {
  const header = Buffer.alloc(6);
  header.writeUInt16LE(0, 0);
  header.writeUInt16LE(1, 2); // type: icon
  header.writeUInt16LE(images.length, 4);
  const entries: Buffer[] = [];
  let offset = 6 + 16 * images.length;
  for (const { size, data } of images) {
    const entry = Buffer.alloc(16);
    entry.writeUInt8(size >= 256 ? 0 : size, 0);
    entry.writeUInt8(size >= 256 ? 0 : size, 1);
    entry.writeUInt8(0, 2); // palette
    entry.writeUInt8(0, 3);
    entry.writeUInt16LE(1, 4); // colour planes
    entry.writeUInt16LE(32, 6); // bits per pixel
    entry.writeUInt32LE(data.length, 8);
    entry.writeUInt32LE(offset, 12);
    offset += data.length;
    entries.push(entry);
  }
  return Buffer.concat([header, ...entries, ...images.map((image) => image.data)]);
}

writeFileSync(out('favicon.svg'), `${DESIGNS[32]}\n`);
const [i16, i32, i48] = await Promise.all([png(DESIGNS[16], 16), png(DESIGNS[32], 32), png(DESIGNS[48], 48)]);
writeFileSync(
  out('favicon.ico'),
  ico([
    { size: 16, data: i16 },
    { size: 32, data: i32 },
    { size: 48, data: i48 },
  ]),
);
writeFileSync(out('favicon-32x32.png'), i32);
writeFileSync(out('apple-touch-icon.png'), await png(DESIGNS.touch, 180));
writeFileSync(out('icon-192.png'), await png(DESIGNS.app, 192));
writeFileSync(out('icon-512.png'), await png(DESIGNS.app, 512));
writeFileSync(
  out('site.webmanifest'),
  `${JSON.stringify(
    {
      name: 'DrukujŚwiat',
      short_name: 'DrukujŚwiat',
      start_url: '/',
      display: 'browser',
      background_color: CANVAS,
      theme_color: CANVAS,
      icons: [
        { src: '/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any maskable' },
        { src: '/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any maskable' },
      ],
    },
    null,
    2,
  )}\n`,
);
console.log('Icons written to public/.');
