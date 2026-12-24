import { COMFORT_LEVELS } from "@/modules/catalog";
import { describe, expect, it } from "vitest";
import { nextComfort } from "./comfort";

const [first, second] = COMFORT_LEVELS;

describe("nextComfort", () => {
  it("sells one level after the other, each from its own player level on", () => {
    expect(nextComfort(0, 1, first.unlockLevel)).toBe(first);
    expect(nextComfort(1, 2, second.unlockLevel)).toBe(second);
    expect(() => nextComfort(0, 1, first.unlockLevel - 1)).toThrow("cafe.locked_by_level");
    expect(() => nextComfort(COMFORT_LEVELS.length, COMFORT_LEVELS.length + 1, 99)).toThrow("cafe.max_comfort");
  });

  it("does not sell the next one to a second tap on the same button", () => {
    expect(() => nextComfort(1, 1, 99)).toThrow("cafe.comfort_changed");
  });
});
