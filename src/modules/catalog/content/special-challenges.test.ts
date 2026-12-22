import { describe, expect, it } from "vitest";
import { CHALLENGES } from "./challenges";
import { SPECIAL_CHALLENGES } from "./special-challenges";

/** They are typed in by hand, and a mistake here only shows on the day of the launch. */
describe("SPECIAL_CHALLENGES", () => {
  it("has valid dates, in order, and whole amounts of Diamonds", () => {
    for (const { startsAt, endsAt, reward } of SPECIAL_CHALLENGES) {
      expect(Date.parse(startsAt)).toBeLessThan(Date.parse(endsAt));
      expect(`${startsAt} ${endsAt}`).toMatch(/^\S+-03:00 \S+-03:00$/);
      expect(Number.isInteger(reward.premium) && reward.premium >= 0).toBe(true);
    }
  });

  it("never reuses a key", () => {
    const keys = [...CHALLENGES, ...SPECIAL_CHALLENGES].map(({ key }) => key);
    expect(new Set(keys).size).toBe(keys.length);
  });
});
