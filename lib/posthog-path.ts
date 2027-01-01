import entries from './search-entry.json';

// Only known public pages can be reported. Private links and arbitrary 404
// paths can contain identifiers even when the query string has been removed.
const publicPaths = new Set([...entries.paths, '/privacy', '/terms', '/thank-you']);

export function isPostHogPage(pathname: unknown) {
  return typeof pathname === 'string' && publicPaths.has(pathname.replace(/\/$/, '') || '/');
}
