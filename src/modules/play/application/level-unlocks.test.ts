import { EXPANSIONS, levelForWaiters, RECIPES } from "@/modules/catalog";
import { describe, expect, it } from "vitest";
import { unlocksBetween } from "./level-unlocks";

/** Levels never end; these are the ones that already have content. */
const LAST_WITH_CONTENT = Math.max(...RECIPES.map(({ unlockLevel }) => unlockLevel));
const LEVELS = Array.from({ length: LAST_WITH_CONTENT - 1 }, (_, i) => i + 2);

function noveltiesOf(level: number): number {
  const { recipes, lines, items, expansions, comforts, waiterSlots, stoveLevels, supplies, xpBoosts, neighborTalk } = unlocksBetween(
    level - 1,
    level,
  );
  const lists = [recipes, lines, items, comforts, stoveLevels, supplies, xpBoosts];
  return lists.reduce((sum, list) => sum + list.length, 0) + Math.min(1, expansions.length) + Math.min(1, waiterSlots) + Number(neighborTalk);
}

describe("unlocks by level", () => {
  it("brings at least one new dish at every level, and never more than two after the first choices, at level 2", () => {
    for (const level of LEVELS) {
      const { recipes } = unlocksBetween(level - 1, level);
      expect(recipes.length, `level ${level}`).toBeGreaterThanOrEqual(1);
      expect(recipes.length, `level ${level}`).toBeLessThanOrEqual(level === 2 ? 3 : 2);
    }
  });

  // An average, not a cap: a level may bring more when it makes sense, as long as its neighbors make up for it.
  it("brings around four novelties a level, taking any five in a row", () => {
    const novelties = LEVELS.map(noveltiesOf);
    for (let i = 0; i + 5 <= novelties.length; i++) {
      const average = novelties.slice(i, i + 5).reduce((sum, count) => sum + count, 0) / 5;
      expect(average, `levels ${LEVELS[i]} to ${LEVELS[i + 4]}`).toBeLessThanOrEqual(4.8);
    }
  });

  it("counts a set of matching pieces as one novelty", () => {
    const { lines, items } = unlocksBetween(11, 12);
    expect(lines.map(({ line }) => line.key)).toEqual(["retro"]);
    expect(lines[0].items.map(({ kind }) => kind)).toEqual(["table", "chair"]);
    expect(items).toEqual([]);
  });

  it("leaves out the room and the waiters the player already has", () => {
    const { tier, unlockLevel } = EXPANSIONS[2];
    const slotLevel = levelForWaiters(5)!;
    expect(unlocksBetween(unlockLevel - 1, unlockLevel, { tier: tier - 1, waiters: 1 }).expansions).toHaveLength(1);
    expect(unlocksBetween(unlockLevel - 1, unlockLevel, { tier, waiters: 1 }).expansions).toEqual([]);
    expect(unlocksBetween(slotLevel - 1, slotLevel, { tier, waiters: 4 }).waiterSlots).toBe(1);
    expect(unlocksBetween(slotLevel - 1, slotLevel, { tier, waiters: 5 }).waiterSlots).toBe(0);
  });

  it("adds up several levels gained at once, newest first", () => {
    const { recipes, waiterSlots } = unlocksBetween(2, 6);
    expect(recipes.map((r) => r.unlockLevel)).toEqual([6, 6, 5, 5, 4, 4, 3, 3]);
    expect(waiterSlots).toBe(1);
    expect(unlocksBetween(6, 6).recipes).toEqual([]);
  });
});
