/** Page of a neighbor's café. */
export function visitHref(username: string): string {
  return `/play/visit/${encodeURIComponent(username)}`;
}
