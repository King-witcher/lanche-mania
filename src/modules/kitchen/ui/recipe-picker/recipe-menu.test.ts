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
type Query = Omit<Parameters<typeof recipeMenu>[1], "presentKeys"> & { present?: string[] };
const keys = ({ present = [], ...query }: Query) => recipeMenu(RECIPES, { ...query, presentKeys: new Set(present) }).map((r) => r.key);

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

  it("para variar, mostra só o que já dá para cozinhar e ainda não está no balcão nem no fogão", () => {
    expect(keys({ playerLevel: 4, filter: "missing", present: ["juice", "stew"] })).toEqual(["cake", "coffee", "bread"]);
    expect(keys({ playerLevel: 1, filter: "missing", present: ["coffee", "bread"] })).toEqual([]);
  });

  it("puts the dishes of an event before newer ones, and only peeks at the next level of them too", () => {
    const eventKeys = new Set(["bread", "feast"]);
    expect(keys({ playerLevel: 4, filter: "all", eventKeys })).toEqual(["bread", "cake", "stew", "juice", "coffee", "feast"]);
    expect(keys({ playerLevel: 2, filter: "all", eventKeys })).not.toContain("feast");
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
