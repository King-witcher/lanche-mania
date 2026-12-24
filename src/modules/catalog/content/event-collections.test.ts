import { describe, expect, it } from "vitest";
import { EVENT_BASE_LEVEL, EVENT_COLLECTIONS, findFurniture, FURNITURE, priceAt, SURFACES } from "..";

describe("event collections", () => {
  it("have valid dates of Brasília, in order", () => {
    for (const { startsAt, endsAt } of EVENT_COLLECTIONS) {
      expect(`${startsAt} ${endsAt}`).toMatch(/^\S+-03:00 \S+-03:00$/);
      expect(Date.parse(startsAt)).toBeLessThan(Date.parse(endsAt));
    }
  });

  it("stay out of what is always on sale, so nothing else asks for their pieces", () => {
    const always = new Set([...FURNITURE, ...SURFACES].map(({ key }) => key));
    const limited = EVENT_COLLECTIONS.flatMap(({ furniture, surfaces }) => [...furniture, ...surfaces]);
    expect(limited.filter(({ key }) => always.has(key))).toEqual([]);
  });

  it("cost what the catalog says up to the base level, and more coins from there on", () => {
    const armchair = findFurniture("poltrona_papai_noel")!;
    expect(priceAt(armchair, 1)).toEqual(armchair.price);
    expect(priceAt(armchair, EVENT_BASE_LEVEL)).toEqual(armchair.price);
    expect(priceAt(armchair, 2 * EVENT_BASE_LEVEL)).toEqual({ currency: "coins", amount: 4 * armchair.price.amount });
    expect(priceAt(armchair, 20).amount % 100).toBe(0);
  });

  it("keep their price in Diamonds at any level, and so does everything always on sale", () => {
    for (const piece of [findFurniture("treno_papai_noel")!, ...FURNITURE, ...SURFACES]) {
      expect(priceAt(piece, 50), piece.key).toEqual(piece.price);
    }
  });
});
