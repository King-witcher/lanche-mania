import { Container, Graphics, Matrix, Sprite, type Texture } from "pixi.js";
import { SCENE_COLORS } from "./colors";
import { isInsideGrid, tileToWorld, worldToTile, type Cell, type Point } from "./iso";
import { EXPANSION_ARROW } from "./scene-art";
import { spriteTexture } from "./sprites";
import type { SceneExpansion } from "./types";

/** In tiles, from the tail to the tip. */
const ARROW_LENGTH = 1.2;
/** A darker copy this many world px below the arrow makes it look thick. */
const ARROW_THICKNESS = 3.5;
const ARROW_SIDE = 0xb0b0b0;
/** Each tile of the outline is a dash with a gap around it. */
const DASH = { from: 0.18, to: 0.82 } as const;

/** The ground the next expansion would take, on the two front sides of the room, with an arrow lying on each. */
export class ExpansionLot {
  /** Lies on the ground, behind everything that stands on it. */
  readonly container = new Container({ eventMode: "none" });
  private readonly ground = new Graphics();
  private readonly arrows = new Container();
  private lot: { size: number; expansion: SceneExpansion } | null = null;
  private key = "";
  private hovered = false;

  constructor() {
    this.container.addChild(this.ground, this.arrows);
  }

  /** `size` is the room's current one. Cheap to repeat: it redraws only when something changed. */
  show(size: number, expansion: SceneExpansion | null): void {
    const key = JSON.stringify([size, expansion]);
    if (key === this.key) return;
    this.key = key;
    this.lot = expansion && { size, expansion };
    this.drawGround();
    this.layArrows();
  }

  contains(point: Point): boolean {
    if (!this.lot) return false;
    const cell = worldToTile(point);
    return isInsideGrid(cell, this.lot.expansion.size) && !isInsideGrid(cell, this.lot.size);
  }

  /** Both sides light up together: one purchase brings the two. */
  setHovered(hovered: boolean): void {
    if (hovered === this.hovered) return;
    this.hovered = hovered;
    this.drawGround();
  }

  private layArrows(): void {
    for (const child of this.arrows.removeChildren()) child.destroy();
    const texture = spriteTexture(EXPANSION_ARROW);
    if (!this.lot || !texture) return;
    // Much smaller on screen than the file: without this its outline looks jagged.
    texture.source.autoGenerateMipmaps = true;
    const { size, expansion } = this.lot;
    const across = (size + expansion.size) / 2;
    this.arrows.addChild(
      ...arrowOnFloor(texture, { x: across, y: size / 2 }, "x"),
      ...arrowOnFloor(texture, { x: size / 2, y: across }, "y"),
    );
    this.arrows.alpha = expansion.affordable ? 1 : 0.5;
  }

  private drawGround(): void {
    const g = this.ground;
    g.clear();
    if (!this.lot) return;
    const { size, expansion } = this.lot;
    const end = expansion.size;
    const color = expansion.affordable ? SCENE_COLORS.ready : SCENE_COLORS.outline;
    const area = [[size, 0], [end, 0], [end, end], [0, end], [0, size], [size, size]];
    const corners = area.flatMap(([x, y]) => {
      const at = tileToWorld(x, y);
      return [at.x, at.y];
    });
    const alpha = (expansion.affordable ? 0.22 : 0.1) + (this.hovered ? 0.16 : 0);
    g.poly(corners).fill({ color, alpha });

    const line = (x1: number, y1: number, x2: number, y2: number) => {
      const from = tileToWorld(x1, y1);
      const to = tileToWorld(x2, y2);
      g.moveTo(from.x, from.y).lineTo(to.x, to.y);
    };
    for (let i = 0; i < end; i++) {
      line(end, i + DASH.from, end, i + DASH.to);
      line(i + DASH.from, end, i + DASH.to, end);
    }
    for (let i = size; i < end; i++) {
      line(i + DASH.from, 0, i + DASH.to, 0);
      line(0, i + DASH.from, 0, i + DASH.to);
    }
    g.stroke({ width: 3, color, alpha: expansion.affordable || this.hovered ? 0.9 : 0.5, cap: "round" });
  }
}

/** The art, drawn from straight above and pointing right, laid on the floor along one of its axes: the angle is exactly the floor's. */
function arrowOnFloor(texture: Texture, center: Cell, pointsTo: "x" | "y"): Sprite[] {
  const perPx = ARROW_LENGTH / texture.width;
  const x = tileToWorld(perPx, 0);
  const y = tileToWorld(0, perPx);
  const [ahead, side] = pointsTo === "x" ? [x, y] : [y, x];
  const at = tileToWorld(center.x, center.y);
  return [ARROW_THICKNESS, 0].map((drop) => {
    const sprite = new Sprite({ texture, anchor: 0.5, tint: drop > 0 ? ARROW_SIDE : 0xffffff });
    sprite.setFromMatrix(new Matrix(ahead.x, ahead.y, side.x, side.y, at.x, at.y + drop));
    return sprite;
  });
}
