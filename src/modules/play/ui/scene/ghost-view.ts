import { Container, Sprite } from "pixi.js";
import { SCENE_COLORS } from "./colors";
import { boxHitArea, furnitureShape, furnitureView, type FurnitureShape } from "./draw-furniture";
import { tileToWorld, type Point } from "./iso";
import { outlineSprite } from "./sprites";
import type { SceneGhost } from "./types";

const LIFT = 7;
/** Time constant of the glide from one tile to the next. */
const GLIDE_MS = 45;
const BLOCKED_TINT = 0xffa8a0;

/** The piece in the player's hand: lifted from the floor, gliding between tiles, red where it does not fit. */
export class GhostView {
  readonly container = new Container();
  private key = "";
  private spot: Point | null = null;
  /** How far the drawing still is from its tile. */
  private lag: Point = { x: 0, y: 0 };
  private shape: FurnitureShape | null = null;
  private readonly reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  draw(ghost: SceneGhost | null): void {
    const key = JSON.stringify(ghost);
    if (key === this.key) return;
    this.key = key;
    for (const child of this.container.removeChildren()) child.destroy();
    this.shape = ghost && furnitureShape(ghost);
    if (!ghost || !this.shape) {
      this.spot = null;
      return;
    }

    const view = furnitureView(ghost, this.shape);
    if (view instanceof Sprite) {
      const outline = outlineSprite(view, ghost.valid ? SCENE_COLORS.ghostOk : SCENE_COLORS.ghostBad);
      if (outline) this.container.addChild(outline);
      if (!ghost.valid) view.tint = BLOCKED_TINT;
    }
    this.container.addChild(view);
    this.container.alpha = ghost.valid ? 0.95 : 0.8;
    this.container.zIndex = this.shape.depth * 10 + 8;
    this.glideTo(tileToWorld(ghost.x, ghost.y));
  }

  tick(deltaMs: number): void {
    if (!this.spot) return;
    const keep = Math.exp(-deltaMs / GLIDE_MS);
    this.lag = { x: this.lag.x * keep, y: this.lag.y * keep };
    this.container.position.set(this.lag.x, this.lag.y - LIFT);
  }

  contains(point: Point): boolean {
    return this.shape !== null && boxHitArea(this.shape.bounds).contains(point.x, point.y + LIFT);
  }

  private glideTo(spot: Point): void {
    const from = this.spot;
    this.lag =
      from && !this.reducedMotion
        ? { x: from.x + this.lag.x - spot.x, y: from.y + this.lag.y - spot.y }
        : { x: 0, y: 0 };
    this.spot = spot;
    this.container.position.set(this.lag.x, this.lag.y - LIFT);
  }
}
