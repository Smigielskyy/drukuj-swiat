/**
 * Portfolio thumbnail geometry – plain TypeScript, no Astro imports, so it is
 * shared by the components and the unit tests (tests/portfolio.test.ts).
 *
 * Thumbnails sit on a white mat (passe-partout) whose padding is a fixed share
 * of the frame WIDTH (CSS percentage padding is always relative to width).
 *
 *  - portrait frame: the mat is 4:5; the photo fills the opening inside it.
 *    `cover` crops a derived web copy to the opening (centred); `contain`
 *    fits the whole photo into the opening without cropping.
 *  - wide frame: the mat takes the photo's own proportions, so the photo is
 *    shown whole (used for landscape prints that a 4:5 crop would cut).
 *
 * Only derived web copies are ever cropped: source files stay untouched and
 * the lightbox always shows the complete photograph.
 */

/** Mat padding as a share of the frame width (matches `p-[6%]`). */
export const MAT_PADDING = 0.06;

/** Outer frame ratio (width / height) of the default portrait thumbnail. */
export const PORTRAIT_FRAME_RATIO = 4 / 5;

/** Ratio (width / height) of the opening inside a mat of the given outer ratio. */
export function matOpeningRatio(frameRatio: number, padding = MAT_PADDING): number {
  const innerWidth = 1 - 2 * padding;
  const innerHeight = 1 / frameRatio - 2 * padding;
  return innerWidth / innerHeight;
}

/** Outer frame ratio for a mat whose opening has exactly `photoRatio`. */
export function frameRatioForOpening(photoRatio: number, padding = MAT_PADDING): number {
  const innerWidth = 1 - 2 * padding;
  return 1 / (innerWidth / photoRatio + 2 * padding);
}

export interface CropBox {
  x: number;
  y: number;
  width: number;
  height: number;
}

/**
 * The centred crop that a `fit: cover`, `position: center` resize keeps from a
 * `width` × `height` image when the target has `ratio` (width / height).
 */
export function centreCrop(width: number, height: number, ratio: number): CropBox {
  if (width / height > ratio) {
    const cropWidth = Math.round(height * ratio);
    return { x: Math.round((width - cropWidth) / 2), y: 0, width: cropWidth, height };
  }
  const cropHeight = Math.round(width / ratio);
  return { x: 0, y: Math.round((height - cropHeight) / 2), width, height: cropHeight };
}

/** Two-digit display number, e.g. 1 → "01". */
export function tileNumber(index: number): string {
  return String(index + 1).padStart(2, '0');
}
