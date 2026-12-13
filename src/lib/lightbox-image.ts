/**
 * Full-size image for the lightbox: the COMPLETE photograph (never cropped),
 * as WebP in a few widths, never upscaled. Shared by Gallery.astro and the
 * /realizacje/ mosaic, so every lightbox gets the same output.
 */
import type { ImageMetadata } from 'astro';
import { getImage } from 'astro:assets';

const LIGHTBOX_WIDTHS = [1080, 1600, 2400];

export function getLightboxImage(src: ImageMetadata) {
  const widths = LIGHTBOX_WIDTHS.filter((w) => w < src.width).concat(Math.min(src.width, 2400));
  return getImage({ src, widths: [...new Set(widths)], format: 'webp', quality: 85 });
}
