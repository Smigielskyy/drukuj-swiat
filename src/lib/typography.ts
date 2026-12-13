/**
 * Polish typesetting: single-letter words (a, i, o, u, w, z) must not be
 * left at the end of a line. Binds each one to the following word with a
 * non-breaking space. Apply to running copy rendered by components.
 */
const SHORT_WORD = /(^|[\s(„"])([aiouwzAIOUWZ])\s+/g;

export function bindShortWords(text: string): string {
  // Run twice so consecutive short words ("i w domu") are all bound.
  return text.replace(SHORT_WORD, '$1$2 ').replace(SHORT_WORD, '$1$2 ');
}
