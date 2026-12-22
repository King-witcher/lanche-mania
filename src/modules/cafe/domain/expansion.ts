import { findExpansion, type Expansion } from "@/modules/catalog";
import { DomainError } from "@/shared/kernel";

export function sizeForTier(tier: number): number {
  const expansion = findExpansion(tier);
  if (!expansion) throw new DomainError("cafe.unknown_tier", undefined, { tier });
  return expansion.size;
}

/** The tier right after `currentTier`, if the player may buy it now. */
export function nextExpansion(currentTier: number, playerLevel: number): Expansion {
  const next = findExpansion(currentTier + 1);
  if (!next) throw new DomainError("cafe.max_size", undefined, { tier: currentTier });
  if (playerLevel < next.unlockLevel) {
    throw new DomainError("cafe.locked_by_level", undefined, {
      tier: next.tier,
      unlockLevel: next.unlockLevel,
    });
  }
  return next;
}
