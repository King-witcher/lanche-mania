import { findFurniture, type Furniture } from "@/modules/catalog";
import { DomainError } from "@/shared/kernel";

export function requireFurniture(key: string): Furniture {
  const furniture = findFurniture(key);
  if (!furniture) throw new DomainError("cafe.unknown_furniture", undefined, { key });
  return furniture;
}

export function ensureFurnitureUnlocked(furniture: Furniture, playerLevel: number): void {
  if (playerLevel < furniture.unlockLevel) {
    throw new DomainError("cafe.locked_by_level", undefined, {
      key: furniture.key,
      unlockLevel: furniture.unlockLevel,
    });
  }
}
