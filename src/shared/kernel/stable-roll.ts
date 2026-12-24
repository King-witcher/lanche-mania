/**
 * A number in [0, 1) that looks random but always comes out the same for the
 * same text, on any machine: FNV-1a, then a final mix so that texts that differ
 * only at the end still land far apart.
 */
export function stableRoll(text: string): number {
  let hash = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) hash = Math.imul(hash ^ text.charCodeAt(i), 0x01000193);
  hash = Math.imul(hash ^ (hash >>> 16), 0x85ebca6b);
  hash = Math.imul(hash ^ (hash >>> 13), 0xc2b2ae35);
  return ((hash ^ (hash >>> 16)) >>> 0) / 2 ** 32;
}
