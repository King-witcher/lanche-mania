/** What levels unlock, read from the catalog. Pure: used by the level-up dialog and the XP card. */
import {
  EXPANSIONS,
  FURNITURE,
  maxWaitersForLevel,
  RECIPES,
  SURFACES,
  type Expansion,
  type Furniture,
  type Recipe,
  type Surface,
} from "@/modules/catalog";

export type LevelUnlocks = {
  recipes: Recipe[];
  /** Furniture, floors, walls and doors of the shop. */
  items: (Furniture | Surface)[];
  expansions: Expansion[];
  waiterSlots: number;
};

/** Everything unlocked after level `from`, up to and including `to`. The newest comes first. */
export function unlocksBetween(from: number, to: number): LevelUnlocks {
  const unlocked = <T extends { unlockLevel: number }>(entries: readonly T[]): T[] =>
    entries.filter((e) => e.unlockLevel > from && e.unlockLevel <= to).sort((a, b) => b.unlockLevel - a.unlockLevel);
  return {
    recipes: unlocked(RECIPES),
    items: unlocked([...FURNITURE, ...SURFACES]),
    expansions: unlocked(EXPANSIONS),
    waiterSlots: maxWaitersForLevel(to) - maxWaitersForLevel(from),
  };
}

/** Everything reaching `level` unlocks, as names. */
export function levelUnlockNames(level: number): string[] {
  const { recipes, items, expansions, waiterSlots } = unlocksBetween(level - 1, level);
  return [
    ...[...recipes, ...items].map((entry) => entry.name),
    ...(waiterSlots > 0 ? ["+1 vaga de garçom"] : []),
    ...(expansions.length > 0 ? ["uma ampliação"] : []),
  ];
}
