import type { Graphics } from "pixi.js";
import { SCENE_COLORS } from "./colors";
import type { Point } from "./iso";

/** About 10 px wide at scale 1, centered on the point. */
export function drawHeart(g: Graphics, { x, y }: Point, scale: number): void {
  const r = 2.5 * scale;
  g.circle(x - r, y - 2 * scale, r)
    .circle(x + r, y - 2 * scale, r)
    .fill(SCENE_COLORS.terracotta);
  g.poly([x - 2 * r, y - scale, x + 2 * r, y - scale, x, y + 5 * scale]).fill(SCENE_COLORS.terracotta);
}
