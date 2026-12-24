import type { Furniture, Rotation } from "@/modules/catalog";
import { footprint } from "@/modules/cafe/client";
import { depthOf, tileToWorld, type Point } from "./iso";

export type FurniturePlacement = { furnitureKey: string; x: number; y: number; rotation: Rotation };

export type FurnitureStance = {
  /** The drawing of the side that shows; none for a piece without art. */
  art: string | undefined;
  /** Where the bottom center of the art goes, in world px. */
  foot: Point;
  mirrored: boolean;
  /** The front-most tile of the footprint. */
  depth: number;
};

/**
 * Sprite art spans the footprint width with its bottom on the footprint's front
 * corner. Rotations 90/270 mirror the 0/180 art: the footprint mirrors too.
 */
export function furnitureStance({ x, y, rotation }: FurniturePlacement, furniture: Furniture): FurnitureStance {
  const { width, depth } = footprint(furniture, rotation);
  const sprite = furniture.visual.sprite;
  const facingAway = rotation === 180 || rotation === 270;
  const left = tileToWorld(x, y + depth);
  const right = tileToWorld(x + width, y);
  return {
    art: facingAway ? (sprite?.back ?? sprite?.front) : sprite?.front,
    foot: { x: (left.x + right.x) / 2, y: tileToWorld(x + width, y + depth).y },
    mirrored: rotation === 90 || rotation === 270,
    depth: depthOf(x + width - 1, y + depth - 1),
  };
}
