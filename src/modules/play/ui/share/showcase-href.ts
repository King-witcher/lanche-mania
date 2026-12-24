/** Public page of a café: opens without an account and carries its picture to where the link is pasted. */
export function showcaseHref(username: string): string {
  return `/cafe/${encodeURIComponent(username)}`;
}
