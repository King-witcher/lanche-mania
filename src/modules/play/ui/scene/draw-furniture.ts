import { Graphics, Polygon, Sprite, type Container } from "pixi.js";
import { findFurniture, type Furniture, type Rotation } from "@/modules/catalog";
import { footprint } from "@/modules/cafe/client";
import { SCENE_COLORS, shade } from "./colors";
import { areaPolygon, depthOf, tileToWorld, type Point } from "./iso";
import { SPRITE_SCALE, spriteTexture } from "./sprites";
import { wallPieceShape, wallPieceView } from "./wall-piece";

/** An axis-aligned box on the grid, in (fractional) tiles, `height` in px. */
export type Box = { x: number; y: number; width: number; depth: number; height: number };

export type FurniturePlacement = { furnitureKey: string; x: number; y: number; rotation: Rotation };

export type FurnitureShape = {
  furniture: Furniture;
  /** Whole footprint of a piece that stands on the floor; wall pieces have none. */
  bounds?: Box;
  /** What is highlighted while editing: its floor, or its stretch of wall. */
  patch: number[];
  hitArea: Polygon;
  /** Where status bubbles and floating texts appear. */
  anchor: Point;
  /** zIndex: the front-most tile of the footprint. */
  depth: number;
};

export function furnitureShape(placement: FurniturePlacement): FurnitureShape | null {
  const furniture = findFurniture(placement.furnitureKey);
  if (!furniture) return null;
  if (furniture.kind === "wall_decor") return wallPieceShape(placement, furniture);
  const { width, depth } = footprint(furniture, placement.rotation);
  const bounds = { x: placement.x, y: placement.y, width, depth, height: furniture.visual.height };
  return {
    furniture,
    bounds,
    patch: areaPolygon(bounds.x, bounds.y, width, depth),
    hitArea: boxHitArea(bounds),
    anchor: topAnchor(bounds),
    depth: depthOf(placement.x + width - 1, placement.y + depth - 1),
  };
}

/** The piece's art, or a placeholder box when it has no sprite (or it failed to load). */
export function furnitureView(placement: FurniturePlacement, shape: FurnitureShape): Container {
  const { furniture, bounds } = shape;
  if (!bounds) return wallPieceView(placement, shape);
  const sprite = furnitureSprite(placement, furniture, bounds);
  if (sprite) return sprite;
  const graphics = new Graphics();
  drawFurniture(graphics, placement, furniture, bounds);
  return graphics;
}

/**
 * Sprite art spans the footprint width with its bottom on the footprint's front
 * corner. Rotations 90/270 mirror the 0/180 art: the footprint mirrors too.
 */
function furnitureSprite(placement: FurniturePlacement, furniture: Furniture, bounds: Box): Sprite | null {
  const art = furniture.visual.sprite;
  if (!art) return null;
  const facingAway = placement.rotation === 180 || placement.rotation === 270;
  const texture = spriteTexture(facingAway ? (art.back ?? art.front) : art.front);
  if (!texture) return null;
  const left = tileToWorld(bounds.x, bounds.y + bounds.depth);
  const right = tileToWorld(bounds.x + bounds.width, bounds.y);
  const front = tileToWorld(bounds.x + bounds.width, bounds.y + bounds.depth);
  const sprite = new Sprite({ texture, anchor: { x: 0.5, y: 1 } });
  sprite.position.set((left.x + right.x) / 2, front.y);
  const mirrored = placement.rotation === 90 || placement.rotation === 270;
  sprite.scale.set(mirrored ? -SPRITE_SCALE : SPRITE_SCALE, SPRITE_SCALE);
  return sprite;
}

/** Placeholder art: boxes tinted with the catalog color, plus a hint of the kind. */
function drawFurniture(g: Graphics, placement: FurniturePlacement, furniture: Furniture, bounds: Box): void {
  const color = furniture.visual.color;
  switch (furniture.kind) {
    case "chair":
      drawChair(g, bounds, placement.rotation, color);
      return;
    case "stove":
      drawBox(g, bounds, color);
      drawBurners(g, bounds);
      return;
    case "counter":
      drawBox(g, { ...bounds, height: bounds.height - 4 }, shade(color, 0.85));
      drawBox(g, { ...bounds, height: 4 }, shade(color, 1.15), bounds.height - 4);
      return;
    default:
      drawBox(g, bounds, color);
  }
}

/** Top-center of the box, where status bubbles float. */
function topAnchor(box: Box): Point {
  const center = tileToWorld(box.x + box.width / 2, box.y + box.depth / 2);
  return { x: center.x, y: center.y - box.height };
}

/** Silhouette (top + two visible faces), for hit testing in world coordinates. */
function boxHitArea(box: Box): Polygon {
  const c = corners(box, 0);
  const h = box.height;
  return new Polygon([
    c.top.x, c.top.y - h,
    c.right.x, c.right.y - h,
    c.right.x, c.right.y,
    c.bottom.x, c.bottom.y,
    c.left.x, c.left.y,
    c.left.x, c.left.y - h,
  ]);
}

export function drawBox(g: Graphics, box: Box, color: number, lift = 0): void {
  const base = corners(box, lift);
  const h = box.height;
  const up = (p: Point) => [p.x, p.y - h];
  g.poly([base.left.x, base.left.y, base.bottom.x, base.bottom.y, ...up(base.bottom), ...up(base.left)]).fill(
    shade(color, 0.72),
  );
  g.poly([base.bottom.x, base.bottom.y, base.right.x, base.right.y, ...up(base.right), ...up(base.bottom)]).fill(
    shade(color, 0.86),
  );
  g.poly([...up(base.top), ...up(base.right), ...up(base.bottom), ...up(base.left)])
    .fill(shade(color, 1.08))
    .stroke({ width: 1, color: SCENE_COLORS.outline, alpha: 0.35 });
}

function corners(box: Box, lift: number) {
  const at = (x: number, y: number) => {
    const p = tileToWorld(x, y);
    return { x: p.x, y: p.y - lift };
  };
  return {
    top: at(box.x, box.y),
    right: at(box.x + box.width, box.y),
    bottom: at(box.x + box.width, box.y + box.depth),
    left: at(box.x, box.y + box.depth),
  };
}

/**
 * Rotation tells where the chair faces: 0 → +y, 90 → +x, 180 → −y, 270 → −x.
 * The backrest sits on the opposite edge; it is drawn before the seat when it
 * is on the far side so the seat overlaps it correctly.
 */
function drawChair(g: Graphics, box: Box, rotation: Rotation, color: number): void {
  const t = 0.22;
  const seatHeight = Math.round(box.height * 0.4);
  const backHeight = box.height;
  const backs: Record<Rotation, Box> = {
    0: { x: box.x, y: box.y, width: box.width, depth: t, height: backHeight },
    90: { x: box.x, y: box.y, width: t, depth: box.depth, height: backHeight },
    180: { x: box.x, y: box.y + box.depth - t, width: box.width, depth: t, height: backHeight },
    270: { x: box.x + box.width - t, y: box.y, width: t, depth: box.depth, height: backHeight },
  };
  const back = backs[rotation];
  const seat = { ...box, x: box.x + 0.12, y: box.y + 0.12, width: box.width - 0.24, depth: box.depth - 0.24, height: seatHeight };
  const backIsFar = rotation === 0 || rotation === 90;
  if (backIsFar) drawBox(g, back, shade(color, 0.9));
  drawBox(g, seat, color);
  if (!backIsFar) drawBox(g, back, shade(color, 0.9));
}

function drawBurners(g: Graphics, box: Box): void {
  const spots = [
    [0.32, 0.32],
    [0.68, 0.68],
  ];
  for (const [fx, fy] of spots) {
    const p = tileToWorld(box.x + box.width * fx, box.y + box.depth * fy);
    g.ellipse(p.x, p.y - box.height, 7, 3.5).fill(0x2b2b2b).stroke({ width: 1, color: 0x6b6b6b });
  }
}
