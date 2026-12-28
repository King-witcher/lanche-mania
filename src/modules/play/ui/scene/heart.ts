import { Sprite } from "pixi.js";
import type { Point } from "./iso";
import { HEART_ART } from "./scene-art";
import { spriteTexture } from "./sprites";

/** `width` in world px, centered on the point. Null when the art did not load. */
export function heartView({ x, y }: Point, width: number): Sprite | null {
  const texture = spriteTexture(HEART_ART);
  if (!texture) return null;
  const heart = new Sprite({ texture, anchor: 0.5, position: { x, y } });
  heart.scale.set(width / texture.width);
  return heart;
}
