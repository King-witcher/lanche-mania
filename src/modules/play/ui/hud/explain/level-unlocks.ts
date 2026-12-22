import { EXPANSIONS, FURNITURE, maxWaitersForLevel, RECIPES, SURFACES } from "@/modules/catalog";

/** What reaching `level` unlocks, read from the catalog: names, plus waiter slots and expansions. */
export function levelUnlocks(level: number): string[] {
  const named = [...RECIPES, ...FURNITURE, ...SURFACES].filter((c) => c.unlockLevel === level).map((c) => c.name);
  const extras = [
    maxWaitersForLevel(level) > maxWaitersForLevel(level - 1) && "+1 vaga de garçom",
    EXPANSIONS.some((e) => e.unlockLevel === level && e.tier > 0) && "uma ampliação",
  ].filter((text): text is string => Boolean(text));
  return [...named, ...extras];
}
