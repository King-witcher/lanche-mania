import { findFurniture, shopKeyOf, stoveUpgradeOf, swapsOf, type Furniture } from "@/modules/catalog";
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

/** An improved stove is never bought ready: it comes from one the player has. */
export function ensureForSale({ key, stove }: Furniture): void {
  if (stove && stove.modelKey !== key) throw new DomainError("cafe.not_for_sale", undefined, { key });
}

/**
 * The next level of a placed stove and its cost. `toLevel` is the one the player agreed to pay
 * for: a repeated request, or one from an outdated screen, must not buy the level after it.
 */
export function requireStoveUpgrade(furniture: Furniture, toLevel: number, playerLevel: number) {
  const upgrade = stoveUpgradeOf(furniture);
  if (!upgrade) throw new DomainError("cafe.not_upgradable", undefined, { key: furniture.key });
  if (upgrade.to.stove?.level !== toLevel) throw new DomainError("cafe.stove_changed", undefined, { key: furniture.key });
  ensureFurnitureUnlocked(upgrade.to, playerLevel);
  return upgrade;
}

export type SwapRequest = { fromKey: string; toKey: string };

/**
 * What a plain stove or a counter turns into and its cost. `fromKey` is the piece the player saw when agreeing
 * to the price: a repeated request, or one from an outdated screen, finds another one there.
 */
export function requireSwap(furniture: Furniture, { fromKey, toKey }: SwapRequest, playerLevel: number) {
  const swaps = swapsOf(furniture);
  if (furniture.key !== fromKey || swaps.length === 0) throw new DomainError("cafe.not_swappable", undefined, { key: furniture.key });
  const swap = swaps.find(({ to }) => to.key === toKey);
  if (!swap) throw new DomainError("cafe.not_for_sale", undefined, { key: toKey });
  ensureFurnitureUnlocked(swap.to, playerLevel);
  return swap;
}

/** Paint is free, but only turns a piece into the same one in another color. */
export function ensureSamePiece(furniture: Furniture, painted: Furniture): void {
  if (!painted.color || shopKeyOf(furniture.key) !== shopKeyOf(painted.key)) {
    throw new DomainError("cafe.not_a_color", undefined, { key: furniture.key, toKey: painted.key });
  }
}
