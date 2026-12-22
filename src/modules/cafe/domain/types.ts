import type { FurnitureKey, Rotation } from "@/modules/catalog";

/** A piece of furniture standing on the café grid. (x, y) is its top-left tile. */
export type PlacedItem = {
  id: string;
  furnitureKey: FurnitureKey;
  x: number;
  y: number;
  rotation: Rotation;
};

/** A placement being considered (new item, or an existing one being moved). */
export type PlacementCandidate = Omit<PlacedItem, "id">;

/** Pieces of one kind kept in the chest: owned, but not in the room. */
export type StoredFurniture = { furnitureKey: FurnitureKey; quantity: number };

/** Everything placement rules need to know about the café. */
export type Layout = {
  /** The grid is square: size x size tiles. */
  size: number;
  items: readonly PlacedItem[];
};

export type Cell = { x: number; y: number };

export const ROTATIONS: readonly Rotation[] = [0, 90, 180, 270];

export function isRotation(value: number): value is Rotation {
  return (ROTATIONS as readonly number[]).includes(value);
}
