import { describe, expect, it } from "vitest";
import { COMFORT_LEVELS } from "./comfort";

describe("comfort levels", () => {
  it("vêm em ordem: cada um libera depois, vale mais e custa mais que o anterior", () => {
    expect(COMFORT_LEVELS.map(({ level }) => level)).toEqual(COMFORT_LEVELS.map((_, i) => i + 1));
    for (const [i, next] of COMFORT_LEVELS.slice(1).entries()) {
      const before = COMFORT_LEVELS[i];
      expect(next.unlockLevel, next.name).toBeGreaterThan(before.unlockLevel);
      expect(next.bonus, next.name).toBeGreaterThan(before.bonus);
      expect(next.price.amount, next.name).toBeGreaterThan(before.price.amount);
    }
  });
});
