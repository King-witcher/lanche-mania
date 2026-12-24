import { Matrix, type Sprite } from "pixi.js";
import { hangingMatrix, wallMatrix, type WallLine } from "./wall-line";

/** Skews a flat picture into the vertical plane over a floor line, between two heights. */
export function layOnWall(sprite: Sprite, line: WallLine, top: number, bottom = 0): void {
  sprite.setFromMatrix(new Matrix(...wallMatrix(sprite.texture, line, top, bottom)));
}

/** Lays decor art at its own size, centered on its line, with its top at `top`. */
export function hangOnWall(sprite: Sprite, line: WallLine, width: number, top: number): void {
  sprite.setFromMatrix(new Matrix(...hangingMatrix(sprite.texture, line, width, top)));
}
