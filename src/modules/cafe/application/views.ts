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

export type RoomView = {
  /** null: never named, so it goes by its owner's name. */
  name: string | null;
  tier: number;
  /** Square grid: size x size tiles. */
  size: number;
  /** How comfortable the house is (GDD §6); 0 until the first one is bought. */
  comfortLevel: number;
  floorKey: string;
  wallKey: string;
  doorKey: string;
  ownedSurfaceKeys: string[];
  items: PlacedItemView[];
  /** The chest: owned pieces that are not in the room (no seats, no decor). */
  stored: StoredFurniture[];
  seats: number;
};

/** With what `play` adds, because it depends on the owner's level. */
export type CafeView = RoomView & {
  /** Points of looks at the time of the view. Always a whole number. */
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
