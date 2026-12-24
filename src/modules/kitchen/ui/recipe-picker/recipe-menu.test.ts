import { describe, expect, it } from "vitest";
import type { Recipe, RecipeStyle } from "@/modules/catalog";
import { HOUR, MINUTE } from "@/shared/kernel";
import { batchLastsMs, recipeMenu } from "./recipe-menu";

const dish = (key: string, unlockLevel: number, style: RecipeStyle): Recipe => ({
  key,
  name: key,
  description: key,
  style,
  course: "savory",
  unlockLevel,
  cost: 10,
  prepSteps: ["Preparar"],
  cookMs: 1000,
  freshMs: 1000,
  servings: 10,
  pricePerServing: 2,
  xpPerServing: 10,
  visual: { color: 0 },
});

const RECIPES = [
  dish("coffee", 1, "quick"),
  dish("bread", 1, "batch"),
  dish("juice", 2, "quick"),
  dish("cake", 4, "batch"),
  dish("stew", 4, "special"),
  dish("feast", 9, "special"),
];
const keys = (query: Parameters<typeof recipeMenu>[1]) => recipeMenu(RECIPES, query).map((r) => r.key);

describe("recipeMenu", () => {
  it("lists unlocked dishes newest first, then only the next level with news", () => {
    expect(keys({ playerLevel: 2, filter: "all" })).toEqual(["juice", "coffee", "bread", "cake", "stew"]);
  });

  it("shows everything once nothing is locked", () => {
    expect(keys({ playerLevel: 9, filter: "all" })).toHaveLength(RECIPES.length);
  });

  it("keeps one style, without reaching further ahead to fill the board", () => {
    expect(keys({ playerLevel: 1, filter: "quick" })).toEqual(["coffee", "juice"]);
    expect(keys({ playerLevel: 1, filter: "special" })).toEqual([]);
  });

  it("puts the dish the mission wants first", () => {
    expect(keys({ playerLevel: 2, filter: "all", wantedRecipeKey: "bread" })[0]).toBe("bread");
  });
});

describe("batchLastsMs", () => {
  it("is how long the hall takes to eat the batch, in whole minutes", () => {
    expect(batchLastsMs({ servings: 260 }, 130)).toBe(2 * HOUR);
    expect(batchLastsMs({ servings: 260 }, 252)).toBe(HOUR + 2 * MINUTE);
    expect(batchLastsMs({ servings: 1 }, 500)).toBe(MINUTE);
  });

  it("has no answer for a hall nobody comes to", () => {
    expect(batchLastsMs({ servings: 260 }, 0)).toBeNull();
  });
});
