import { Sprite, type Container } from "pixi.js";
import type { Furniture } from "@/modules/catalog";
import { spriteTexture } from "./sprites";

/** Slow on purpose: a whole wall of lights must not flash. */
const BLINK_MS = 700;

/**
 * Swaps the lit bulbs of a piece as time goes by; null when its lights do not
 * blink. Every piece follows the same clock, so strings side by side look like one.
 */
export function blinkOf(display: Container, { visual }: Furniture): ((elapsedMs: number) => void) | null {
  const frames = visual.sprite?.blink?.map(spriteTexture);
  if (!(display instanceof Sprite) || !frames?.every((frame) => frame !== null)) return null;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return null;
  return (elapsedMs) => {
    display.texture = frames[Math.floor(elapsedMs / BLINK_MS) % frames.length];
  };
}
