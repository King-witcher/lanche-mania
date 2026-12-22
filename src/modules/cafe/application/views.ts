import type { FurnitureKind, Rotation } from "@/modules/catalog";
import { requireFurniture, type PlacedItem } from "../domain";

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
  seats: number;
  decorScore: number;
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
