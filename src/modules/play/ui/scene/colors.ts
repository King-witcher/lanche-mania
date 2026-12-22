/** Scene palette: warm "lanchonete" tones of our own. */
export const SCENE_COLORS = {
  background: 0xf3e6d3,
  outline: 0x5a3a22,
  door: 0x7a4b2a,
  doorFrame: 0x4e2f1a,
  ghostOk: 0x4fbf8a,
  ghostBad: 0xd9534f,
  selection: 0xffc857,
  cream: 0xfff8ec,
  terracotta: 0xc8603a,
  mint: 0x8fd6b9,
  ready: 0x3fa36b,
  spoiled: 0x8a8a8a,
  barTrack: 0x5a3a22,
  barFill: 0xf2a541,
  text: 0x3b2414,
} as const;

/** Multiplies each RGB channel: < 1 darkens, > 1 lightens (clamped). */
export function shade(color: number, factor: number): number {
  const channel = (shift: number) =>
    Math.min(255, Math.round(((color >> shift) & 0xff) * factor)) << shift;
  return channel(16) | channel(8) | channel(0);
}

export function toCssColor(color: number): string {
  return `#${color.toString(16).padStart(6, "0")}`;
}
