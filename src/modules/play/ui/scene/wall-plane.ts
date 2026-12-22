import { Matrix, type Sprite } from "pixi.js";
import type { Rotation } from "@/modules/catalog";
import { tileToWorld, type Point } from "./iso";
import { SPRITE_SCALE } from "./sprites";

/** Tint of flat art on the left wall, which is in the shade. */
export const IN_SHADE = 0xe6e2de;
/** Flat art is drawn unforeshortened: this many px of file per tile along the wall. */
export const ART_PX_PER_TILE = 271;
/** The strip of wall that decor hangs on, in px above the floor: over the counters and under the ceiling. */
export const HANGING = { bottom: 38, top: 92 };

/** A stretch of a wall's floor line; `left` and `right` as seen on screen. */
export type WallLine = { left: Point; right: Point };

/** Where a wall piece hangs: rotation 0 on the right wall (along y = 0), 90 on the left one (along x = 0). */
export function wallLine({ x, y, rotation }: { x: number; y: number; rotation: Rotation }, width: number): WallLine {
  return rotation === 90
    ? { left: tileToWorld(0, y + width), right: tileToWorld(0, y) }
    : { left: tileToWorld(x, 0), right: tileToWorld(x + width, 0) };
}

/** Skews a flat picture into the vertical plane over a floor line, between two heights. */
export function layOnWall(sprite: Sprite, { left, right }: WallLine, top: number, bottom = 0): void {
  const { width, height } = sprite.texture;
  sprite.setFromMatrix(
    new Matrix((right.x - left.x) / width, (right.y - left.y) / width, 0, (top - bottom) / height, left.x, left.y - top),
  );
}

/** Lays decor art at its own size, centered on its line, with its top at `top`. */
export function hangOnWall(sprite: Sprite, line: WallLine, width: number, top: number): void {
  const margin = (1 - sprite.texture.width / ART_PX_PER_TILE / width) / 2;
  const along = (share: number): Point => ({
    x: line.left.x + (line.right.x - line.left.x) * share,
    y: line.left.y + (line.right.y - line.left.y) * share,
  });
  layOnWall(sprite, { left: along(margin), right: along(1 - margin) }, top, top - sprite.texture.height * SPRITE_SCALE);
}

/** Outline of a stretch of wall between two heights, flattened for Graphics.poly. */
export function wallPatch({ left, right }: WallLine, { bottom, top } = HANGING): number[] {
  return [left.x, left.y - bottom, right.x, right.y - bottom, right.x, right.y - top, left.x, left.y - top];
}
