import type { Container } from "pixi.js";

const FADE_MS = 900;
/** What is left of each color channel in the dark: a bluish night, with the furniture still readable. */
const DARK = { r: 0.36, g: 0.4, b: 0.58 };

/** The lights of the room: they dim everything given to it, and nothing on the street. */
export class RoomLights {
  /** 0 off, 1 on; null until the first look at the café, which is not a change to fade. */
  private level: number | null = null;

  constructor(private readonly lit: readonly Container[]) {}

  step(on: boolean, deltaMs: number): void {
    const target = on ? 1 : 0;
    if (this.level === target) return;
    const change = deltaMs / FADE_MS;
    this.level = this.level === null ? target : on ? Math.min(1, this.level + change) : Math.max(0, this.level - change);
    const tint = tintAt(this.level);
    for (const container of this.lit) container.tint = tint;
  }
}

function tintAt(level: number): number {
  const channel = (dark: number) => Math.round(255 * (dark + (1 - dark) * level));
  return (channel(DARK.r) << 16) | (channel(DARK.g) << 8) | channel(DARK.b);
}
