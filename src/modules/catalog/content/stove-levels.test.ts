import { describe, expect, it } from "vitest";
import { ALL_FURNITURE, findFurniture, FURNITURE, RECIPES, recipeAtStove, shopKeyOf, stoveUpgradeOf } from "..";

const shopStoves = FURNITURE.filter((piece) => piece.kind === "stove");

describe("stove levels", () => {
  it("take every stove of the shop to level 3, each step paid, prettier and never unlocked earlier", () => {
    for (const first of shopStoves) {
      let stove = first;
      for (const level of [2, 3]) {
        const upgrade = stoveUpgradeOf(stove)!;
        expect(upgrade.to.stove, first.key).toEqual({ level, modelKey: first.key });
        expect(upgrade.price.amount, upgrade.to.key).toBeGreaterThan(0);
        expect(upgrade.to.decorScore, upgrade.to.key).toBeGreaterThan(stove.decorScore);
        expect(upgrade.to.unlockLevel, upgrade.to.key).toBeGreaterThanOrEqual(stove.unlockLevel);
        stove = upgrade.to;
      }
      expect(stoveUpgradeOf(stove)).toBeUndefined();
    }
  });

  it("are the same piece for the shop, and only the first one is on sale", () => {
    const improved = ALL_FURNITURE.filter((piece) => !FURNITURE.includes(piece));
    expect(improved).toHaveLength(shopStoves.length * 2);
    for (const { key } of improved) expect(shopStoves).toContain(findFurniture(shopKeyOf(key)));
  });

  it("make every dish sooner and bigger, and never spoil it earlier", () => {
    for (const recipe of RECIPES) {
      const [two, three] = [recipeAtStove(recipe, 2), recipeAtStove(recipe, 3)];
      expect(recipeAtStove(recipe, 1)).toEqual(recipe);
      expect(three.cookMs, recipe.key).toBeLessThan(two.cookMs);
      expect(two.cookMs, recipe.key).toBeLessThan(recipe.cookMs);
      expect(two.servings, recipe.key).toBeGreaterThan(recipe.servings);
      expect(three.servings, recipe.key).toBeGreaterThanOrEqual(two.servings);
      expect(three.cookMs + three.freshMs, recipe.key).toBe(recipe.cookMs + recipe.freshMs);
    }
  });
});
