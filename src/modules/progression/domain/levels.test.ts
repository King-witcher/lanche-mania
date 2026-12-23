import { levelRewardFor, xpToReachLevel } from "@/modules/catalog";
import { describe, expect, it } from "vitest";
import { addXp, levelForXp } from "./levels";

describe("levelForXp", () => {
  it("starts at level 1", () => {
    expect(levelForXp(0)).toBe(1);
  });

  it("reaches a level exactly at its threshold", () => {
    const threshold = xpToReachLevel(5);
    expect(levelForXp(threshold - 1)).toBe(4);
    expect(levelForXp(threshold)).toBe(5);
  });

  it("never stops, even past the levels that have content", () => {
    for (const level of [31, 100, 500]) expect(levelForXp(xpToReachLevel(level))).toBe(level);
  });
});

describe("addXp", () => {
  it("adds XP without leveling up", () => {
    expect(addXp({ xp: 0, level: 1 }, 5)).toEqual({ xp: 5, level: 1, levelsGained: [] });
  });

  it("reports every level gained at once, with its reward", () => {
    const result = addXp({ xp: 0, level: 1 }, xpToReachLevel(4));
    expect(result.level).toBe(4);
    expect(result.levelsGained).toEqual([2, 3, 4].map((level) => ({ level, reward: levelRewardFor(level) })));
  });

  it("rejects negative or fractional XP", () => {
    expect(() => addXp({ xp: 0, level: 1 }, -1)).toThrow("progression.invalid_xp");
    expect(() => addXp({ xp: 0, level: 1 }, 1.5)).toThrow("progression.invalid_xp");
  });
});
