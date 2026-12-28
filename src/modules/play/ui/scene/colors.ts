import type { SceneGhost } from "./types";

/** Scene palette: warm "lanchonete" tones of our own. */
export const SCENE_COLORS = {
  outline: 0x5a3a22,
  ghostOk: 0x4fbf8a,
  ghostBad: 0xd9534f,
  selection: 0xffc857,
  hover: 0xfff8ec,
  seatOk: 0x4fbf8a,
  seatBad: 0xd9534f,
  cream: 0xfff8ec,
  terracotta: 0xc8603a,
  /** Servings that will sell with a seasoning. */
  seasoned: 0x3f8f4f,
  /** Around a stove with nothing on it: has to show against the blue stove, the green one and the cream walls. */
  freeStove: 0x2fd39a,
  ready: 0x3fa36b,
  spoiled: 0x8a8a8a,
  barTrack: 0x5a3a22,
  barFill: 0xf2a541,
  text: 0x3b2414,
} as const;

/** Red both where the piece does not fit and where a chair would be no seat. */
export const ghostColor = ({ valid, idleChair }: Pick<SceneGhost, "valid" | "idleChair">): number =>
  valid && !idleChair ? SCENE_COLORS.ghostOk : SCENE_COLORS.ghostBad;

/** Multiplies each RGB channel: < 1 darkens, > 1 lightens (clamped). */
export function shade(color: number, factor: number): number {
  const channel = (shift: number) =>
    Math.min(255, Math.round(((color >> shift) & 0xff) * factor)) << shift;
  return channel(16) | channel(8) | channel(0);
}

export function toCssColor(color: number): string {
  return `#${color.toString(16).padStart(6, "0")}`;
}
