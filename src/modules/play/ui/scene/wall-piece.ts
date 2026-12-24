import { Graphics, Polygon, Sprite, type Container } from "pixi.js";
import type { Furniture } from "@/modules/catalog";
import { SCENE_COLORS } from "./colors";
import type { FurnitureShape } from "./draw-furniture";
import type { FurniturePlacement } from "./furniture-stance";
import { spriteTexture } from "./sprites";
import { HANGING, IN_SHADE, wallLine, wallPatch } from "./wall-line";
import { hangOnWall } from "./wall-plane";

/** Behind everything that stands in the room. */
const WALL_DEPTH = -5;

export function wallPieceShape(placement: FurniturePlacement, furniture: Furniture): FurnitureShape {
  const line = wallLine(placement, furniture.size.width);
  const patch = wallPatch(line);
  return {
    furniture,
    patch,
    hitArea: new Polygon(patch),
    anchor: { x: (line.left.x + line.right.x) / 2, y: (line.left.y + line.right.y) / 2 - HANGING.top },
    depth: WALL_DEPTH,
  };
}

/** The piece's art hanging on its wall, or a plain board when it has none. */
export function wallPieceView(placement: FurniturePlacement, { furniture, patch }: FurnitureShape): Container {
  const texture = spriteTexture(furniture.visual.sprite?.front);
  if (!texture) return new Graphics().poly(patch).fill(furniture.visual.color).stroke({ width: 1.5, color: SCENE_COLORS.outline });
  const sprite = new Sprite(texture);
  hangOnWall(sprite, wallLine(placement, furniture.size.width), furniture.size.width, furniture.visual.height);
  if (placement.rotation === 90) sprite.tint = IN_SHADE;
  return sprite;
}
