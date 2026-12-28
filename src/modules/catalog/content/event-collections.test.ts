import { describe, expect, it } from "vitest";
import { EVENT_COLLECTIONS, FURNITURE, RECIPES, SURFACES } from "..";

describe("event collections", () => {
  it("have valid dates of Brasília, in order", () => {
    for (const { startsAt, endsAt } of EVENT_COLLECTIONS) {
      expect(`${startsAt} ${endsAt}`).toMatch(/^\S+-03:00 \S+-03:00$/);
      expect(Date.parse(startsAt)).toBeLessThan(Date.parse(endsAt));
    }
  });

  it("stay out of what is always on sale, so nothing else asks for their pieces and dishes", () => {
    const always = new Set([...FURNITURE, ...SURFACES, ...RECIPES].map(({ key }) => key));
    const limited = EVENT_COLLECTIONS.flatMap(({ furniture, surfaces, recipes }) => [...furniture, ...surfaces, ...recipes]);
    expect(limited.filter(({ key }) => always.has(key))).toEqual([]);
  });
});
