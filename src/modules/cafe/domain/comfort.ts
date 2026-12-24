import { findComfort, type ComfortLevel } from "@/modules/catalog";
import { DomainError } from "@/shared/kernel";

/** The comfort level right after `current`, if the player may buy it now. `wanted` is the one they saw and confirmed. */
export function nextComfort(current: number, wanted: number, playerLevel: number): ComfortLevel {
  const next = findComfort(current + 1);
  if (!next) throw new DomainError("cafe.max_comfort", undefined, { level: current });
  if (wanted !== next.level) throw new DomainError("cafe.comfort_changed", undefined, { wanted, current });
  if (playerLevel < next.unlockLevel) {
    throw new DomainError("cafe.locked_by_level", undefined, { comfort: next.level, unlockLevel: next.unlockLevel });
  }
  return next;
}
