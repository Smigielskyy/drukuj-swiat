/** Ensures a pathname starts and ends with a slash: "dla-firm" → "/dla-firm/". */
export function normalizePath(path: string): string {
  const clean = path.split(/[?#]/)[0] ?? '/';
  const withLeading = clean.startsWith('/') ? clean : `/${clean}`;
  return withLeading.endsWith('/') ? withLeading : `${withLeading}/`;
}

/**
 * Whether a navigation link should be marked as current.
 * Exact match for the homepage; prefix match elsewhere, so a project page
 * (/realizacje/projekt/) keeps "Realizacje" highlighted.
 */
export function isActivePath(currentPath: string, href: string): boolean {
  const current = normalizePath(currentPath);
  const target = normalizePath(href);
  if (target === '/') return current === '/';
  return current === target || current.startsWith(target);
}
