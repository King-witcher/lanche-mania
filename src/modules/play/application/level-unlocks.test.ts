import { MAX_LEVEL } from "@/modules/catalog";
import { describe, expect, it } from "vitest";
import { unlocksBetween } from "./level-unlocks";

const LEVELS = Array.from({ length: MAX_LEVEL - 1 }, (_, i) => i + 2);

describe("unlocks by level", () => {
  it("brings at least one new dish at every level, and never more than two", () => {
    for (const level of LEVELS) {
      const { recipes } = unlocksBetween(level - 1, level);
      expect(recipes.length, `level ${level}`).toBeGreaterThanOrEqual(1);
      expect(recipes.length, `level ${level}`).toBeLessThanOrEqual(2);
    }
  });

  it("never drops more than four novelties at once", () => {
    for (const level of LEVELS) {
      const { recipes, lines, items, expansions, waiterSlots } = unlocksBetween(level - 1, level);
      const novelties =
        recipes.length + lines.length + items.length + Math.min(1, expansions.length) + Math.min(1, waiterSlots);
      expect(novelties, `level ${level}`).toBeLessThanOrEqual(4);
    }
  });

  it("counts a set of matching pieces as one novelty", () => {
    const { lines, items } = unlocksBetween(13, 14);
    expect(lines.map(({ line }) => line.key)).toEqual(["retro"]);
    expect(lines[0].items.length).toBeGreaterThanOrEqual(7);
    expect(items).toEqual([]);
  });

  it("adds up several levels gained at once, newest first", () => {
    const { recipes, waiterSlots } = unlocksBetween(2, 6);
    expect(recipes.map((r) => r.unlockLevel)).toEqual([6, 6, 5, 5, 4, 4, 3, 3]);
    expect(waiterSlots).toBe(2);
    expect(unlocksBetween(6, 6).recipes).toEqual([]);
  });
});
