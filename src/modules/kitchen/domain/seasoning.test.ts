import { describe, expect, it } from "vitest";
import { addDish, emptyCounter, takeServings, type Counter } from "./counter";
import { bonusIfSeasoned, counterWorth, season, seasoningByKey, seasoningOn, sellServings } from "./seasoning";

const NOW = new Date("2026-12-23T12:00:00Z");
const HERBS = seasoningByKey("cheiro_verde");
const PEPPER = seasoningByKey("pimenta");
const CINNAMON = seasoningByKey("canela");

const counterOf = (recipeKey: string, servings: number, seasoned: Partial<Counter> = {}): Counter => ({
  ...addDish(emptyCounter("c1"), { recipeKey, servings, pricePerServing: 10 }, NOW),
  ...seasoned,
});
const withHerbs = (servings: number, seasonedServings: number) =>
  counterOf("lasanha", servings, { seasoningKey: HERBS.key, seasonedServings });

describe("season", () => {
  it("covers the whole counter and uses only what it needs", () => {
    const { counter, used } = season(counterOf("lasanha", 30), HERBS, 50);
    expect(counter).toMatchObject({ servings: 30, seasoningKey: HERBS.key, seasonedServings: 30, pricePerServing: 10 });
    expect(used).toBe(30);
  });

  it("covers what the jar allows, and the rest later with the same seasoning", () => {
    const partly = season(counterOf("lasanha", 80), HERBS, 50);
    expect(partly).toMatchObject({ used: 50, counter: { seasonedServings: 50 } });
    expect(season(partly.counter, HERBS, 100)).toMatchObject({ used: 30, counter: { seasonedServings: 80 } });
    expect(() => season(partly.counter, PEPPER, 50)).toThrow("kitchen.other_seasoning");
  });

  it("refuses what would waste it", () => {
    expect(() => season(emptyCounter("c1"), HERBS, 50)).toThrow("kitchen.counter_empty");
    expect(() => season(counterOf("cafe_coado", 5), HERBS, 50)).toThrow("kitchen.seasoning_does_not_fit");
    expect(() => season(counterOf("brigadeiro", 5), HERBS, 50)).toThrow("kitchen.seasoning_does_not_fit");
    expect(() => season(withHerbs(5, 5), HERBS, 50)).toThrow("kitchen.already_seasoned");
    expect(() => season(counterOf("lasanha", 5), HERBS, 0)).toThrow("kitchen.out_of_seasoning");
  });
});

describe("counterWorth", () => {
  it("adds the bonus only for the seasoned servings", () => {
    expect(counterWorth(counterOf("lasanha", 30), 1)).toBe(300);
    expect(counterWorth(withHerbs(30, 20), 1)).toBe(300 + 20 * HERBS.bonusPerServing);
  });

  it("rounds each serving in a pretty room, as the sale does", () => {
    // 10 coins × 1.22 = 12.2: each customer pays 12.
    expect(counterWorth(counterOf("lasanha", 30), 1.22)).toBe(360);
  });
});

describe("bonusIfSeasoned", () => {
  it("is higher on the dishes the seasoning goes best with", () => {
    expect(bonusIfSeasoned(counterOf("lasanha", 5), HERBS)).toBe(HERBS.bonusPerServing);
    expect(bonusIfSeasoned(counterOf("feijoada", 5), HERBS)).toBeGreaterThan(HERBS.bonusPerServing);
  });

  it("is 0 exactly where the seasoning would be refused", () => {
    const refused = [emptyCounter("c1"), counterOf("cafe_coado", 5), counterOf("lasanha", 5, { seasoningKey: PEPPER.key, seasonedServings: 1 }), withHerbs(5, 5)];
    for (const counter of refused) {
      expect(bonusIfSeasoned(counter, HERBS)).toBe(0);
      expect(() => season(counter, HERBS, 50)).toThrow();
    }
    expect(bonusIfSeasoned(withHerbs(5, 4), HERBS)).toBe(HERBS.bonusPerServing);
    expect(bonusIfSeasoned(counterOf("lasanha", 5), CINNAMON)).toBe(0);
  });
});

describe("sellServings", () => {
  it("sells the seasoned ones first, each at the price with the bonus", () => {
    const { counter, sales } = sellServings(withHerbs(20, 8), 12);
    expect(sales).toEqual([
      { recipeKey: "lasanha", servings: 8, pricePerServing: 10 + HERBS.bonusPerServing },
      { recipeKey: "lasanha", servings: 4, pricePerServing: 10 },
    ]);
    expect(counter).toMatchObject({ servings: 8, seasoningKey: null, seasonedServings: 0 });
  });

  it("keeps the seasoning while some of its servings are left", () => {
    const { counter, sales } = sellServings(withHerbs(20, 8), 5);
    expect(sales.map(({ servings }) => servings)).toEqual([5]);
    expect(counter).toMatchObject({ servings: 15, seasoningKey: HERBS.key, seasonedServings: 3 });
    expect(sellServings(withHerbs(5, 5), 5).counter).toEqual(emptyCounter("c1"));
  });
});

describe("the seasoning on a counter", () => {
  it("does not reach the servings that arrive later", () => {
    const counter = addDish(withHerbs(10, 10), { recipeKey: "lasanha", servings: 20, pricePerServing: 10 }, NOW);
    expect(counter).toMatchObject({ servings: 30, seasonedServings: 10 });
    expect(seasoningOn(counter)).toEqual({ seasoning: HERBS, bonus: HERBS.bonusPerServing });
  });

  it("is saved for last when a neighbor orders", () => {
    expect(takeServings(withHerbs(20, 8), 12, "plain")).toMatchObject({ servings: 8, seasonedServings: 8 });
    expect(takeServings(withHerbs(20, 8), 15, "plain")).toMatchObject({ servings: 5, seasonedServings: 5 });
  });
});
