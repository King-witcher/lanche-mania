import { describe, expect, it } from "vitest";
import type { GameSnapshot } from "../../application/snapshot";
import { addGuests, guestsFromSync, MAX_GUESTS_PER_SYNC, MAX_HOLD_MS, withoutHeld } from "./hall-guests";

const quiet = { customersServed: 0, customersMissed: 0, coinsEarned: 0, xpEarned: 0, reputationChange: 0, sales: [] };
const sync = {
  ...quiet,
  sales: [
    { recipeKey: "cafe", servings: 1, pricePerServing: 2, xpPerServing: 1 },
    { recipeKey: "bolo", servings: 3, pricePerServing: 5, xpPerServing: 2 },
  ],
};
const snapshot = (coins: number, xp: number) =>
  ({ wallet: { coins, premium: 0 }, progress: { xp, level: 2, xpForCurrentLevel: 24, xpForNextLevel: 64 } }) as unknown as GameSnapshot;

describe("hall guests", () => {
  it("brings one guest per sale, each paying the price and XP of their dish", () => {
    const guests = guestsFromSync(sync, 1_000);
    expect(guests.map((g) => [g.recipeKey, g.pays?.coins, g.pays?.xp])).toEqual([
      ["cafe", 2, 1],
      ["bolo", 5, 2],
      ["bolo", 5, 2],
      ["bolo", 5, 2],
    ]);
    expect(new Set(guests.map((g) => g.id)).size).toBe(4);
  });

  it("limits the guests of a long absence", () => {
    const sales = [{ recipeKey: "cafe", servings: 500, pricePerServing: 2, xpPerServing: 1 }];
    expect(guestsFromSync({ ...quiet, sales }, 0)).toHaveLength(MAX_GUESTS_PER_SYNC);
  });

  it("holds the money until the guests pay", () => {
    const guests = guestsFromSync(sync, 0);
    expect(withoutHeld(snapshot(100, 40), guests)).toMatchObject({ wallet: { coins: 83 }, progress: { xp: 33 } });
    expect(withoutHeld(snapshot(100, 40), guests.slice(1))).toMatchObject({ wallet: { coins: 85 }, progress: { xp: 34 } });
    expect(withoutHeld(snapshot(100, 40), [])).toMatchObject({ wallet: { coins: 100 }, progress: { xp: 40 } });
  });

  it("never shows a negative balance or an XP bar below the level", () => {
    expect(withoutHeld(snapshot(3, 25), guestsFromSync(sync, 0))).toMatchObject({ wallet: { coins: 0 }, progress: { xp: 24 } });
  });

  it("stops holding the money of a guest who never got to pay", () => {
    const old = guestsFromSync(sync, 0);
    expect(addGuests(old, quiet, MAX_HOLD_MS - 1)).toHaveLength(4);
    expect(addGuests(old, quiet, MAX_HOLD_MS)).toEqual([]);
  });
});
