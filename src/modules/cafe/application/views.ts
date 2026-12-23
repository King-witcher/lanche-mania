import type { FurnitureKind, Rotation } from "@/modules/catalog";
import { requireFurniture, type PlacedItem, type StoredFurniture } from "../domain";

/** Serializable shapes returned to `play` and the browser. */
export type PlacedItemView = {
  id: string;
  furnitureKey: string;
  kind: FurnitureKind;
  x: number;
  y: number;
  rotation: Rotation;
};

export type CafeView = {
  tier: number;
  /** Square grid: size x size tiles. */
  size: number;
  floorKey: string;
  wallKey: string;
  doorKey: string;
  ownedSurfaceKeys: string[];
  items: PlacedItemView[];
  /** The chest: owned pieces that are not in the room (no seats, no decor). */
  stored: StoredFurniture[];
  seats: number;
  /** Points of looks, with those for matching. Always a whole number. */
  decorScore: number;
  /** The part of `decorScore` that comes from pieces of the same line. */
  matchPoints: number;
};

export function toPlacedItemView(item: PlacedItem): PlacedItemView {
  return {
    id: item.id,
    furnitureKey: item.furnitureKey,
    kind: requireFurniture(item.furnitureKey).kind,
    x: item.x,
    y: item.y,
    rotation: item.rotation,
  };
}
