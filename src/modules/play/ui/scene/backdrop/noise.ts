/** Deterministic hash in [0, 1): the city looks random but never changes between visits. */
export function noise(x: number, y: number, seed: number): number {
  let h = Math.imul(Math.round(x * 16), 374761393) ^ Math.imul(Math.round(y * 16), 668265263) ^ Math.imul(seed, 2147483647);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  h = Math.imul(h ^ (h >>> 16), 1597334677);
  return ((h ^ (h >>> 15)) >>> 0) / 4294967296;
}
