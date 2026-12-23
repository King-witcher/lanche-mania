import { MAX_LEVEL, XP_BOOST_PACKS, xpBoostServings } from "@/modules/catalog";
import { describe, expect, it } from "vitest";
import { boostSales, boughtBoostToday, buyBoost } from "./xp-boost";

const NOW = new Date("2026-12-22T15:00:00Z");
const never = { servingsLeft: 0, boughtAt: null };
const [small, large] = XP_BOOST_PACKS;
const LEVEL = large.unlockLevel;

describe("buyBoost", () => {
  it("covers more servings at higher levels and adds to what is left", () => {
    expect(buyBoost(never, large, LEVEL, NOW)).toEqual({ servingsLeft: xpBoostServings(large, LEVEL), boughtAt: NOW });
    const yesterday = { servingsLeft: 40, boughtAt: new Date("2026-12-21T15:00:00Z") };
    expect(buyBoost(yesterday, small, 20, NOW).servingsLeft).toBe(40 + xpBoostServings(small, 20));
    expect(xpBoostServings(small, 20)).toBeGreaterThan(xpBoostServings(small, LEVEL));
  });

  it("is sold once a day whatever the pack, and the day turns at 4 am in Brasília", () => {
    const bought = buyBoost(never, small, LEVEL, new Date("2026-12-23T01:00:00Z"));
    const beforeFour = new Date("2026-12-23T06:59:59Z");
    expect(boughtBoostToday(bought, beforeFour)).toBe(true);
    expect(() => buyBoost(bought, large, LEVEL, beforeFour)).toThrow("progression.boost_bought_today");
    const twice = buyBoost(bought, large, LEVEL, new Date("2026-12-23T07:00:00Z"));
    expect(twice.servingsLeft).toBe(xpBoostServings(small, LEVEL) + xpBoostServings(large, LEVEL));
  });

  it("is refused where it is locked or useless", () => {
    expect(() => buyBoost(never, large, LEVEL - 1, NOW)).toThrow("progression.boost_locked");
    expect(() => buyBoost(never, small, MAX_LEVEL, NOW)).toThrow("progression.boost_at_max_level");
    expect(buyBoost(never, small, MAX_LEVEL - 1, NOW).servingsLeft).toBeGreaterThan(0);
  });
});

describe("boostSales", () => {
  const cafe = { recipeKey: "cafe", servings: 10, xpPerServing: 1 };
  const bobo = { recipeKey: "bobo", servings: 4, xpPerServing: 2 };
  const xpOf = (sales: { servings: number; xpPerServing: number }[]) => sales.reduce((sum, s) => sum + s.servings * s.xpPerServing, 0);

  it("changes nothing without a boost", () => {
    expect(boostSales([bobo, cafe], 0)).toEqual({ sales: [bobo, cafe], servingsLeft: 0 });
  });

  it("doubles every serving it covers and keeps the rest for later", () => {
    const { sales, servingsLeft } = boostSales([cafe, bobo], 100);
    expect(xpOf(sales)).toBe(2 * xpOf([cafe, bobo]));
    expect(servingsLeft).toBe(86);
  });

  it("starts with the dishes worth most XP when it cannot cover all, and loses no serving", () => {
    const { sales, servingsLeft } = boostSales([cafe, bobo], 6);
    expect(sales).toEqual([
      { ...bobo, xpPerServing: 4 },
      { ...cafe, servings: 2, xpPerServing: 2 },
      { ...cafe, servings: 8 },
    ]);
    expect(servingsLeft).toBe(0);
  });

  it("waits while nothing is sold", () => {
    expect(boostSales([], 50)).toEqual({ sales: [], servingsLeft: 50 });
  });
});
