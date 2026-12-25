import { describe, expect, it } from "vitest";
import { ALL_FURNITURE, findFurniture, FURNITURE, RECIPES, recipeAtStove, shopKeyOf, swapsOf, stoveUpgradeOf, type Furniture } from "..";

const shopStoves = FURNITURE.filter((piece) => piece.kind === "stove");

const plain = findFurniture("fogao_simples")!;
const models = shopStoves.filter((piece) => piece !== plain);

describe("stove levels", () => {
  it("take every model but the plain one to level 3, each step paid and never unlocked earlier", () => {
    for (const first of models) {
      expect(first.stove, first.key).toEqual({ level: 1, modelKey: first.key });
      let stove = first;
      for (const level of [2, 3]) {
        const upgrade = stoveUpgradeOf(stove)!;
        expect(upgrade.to.stove, first.key).toEqual({ level, modelKey: first.key });
        expect(upgrade.price.amount, upgrade.to.key).toBeGreaterThan(0);
        expect(upgrade.to.unlockLevel, upgrade.to.key).toBeGreaterThanOrEqual(stove.unlockLevel);
        stove = upgrade.to;
      }
      expect(stoveUpgradeOf(stove)).toBeUndefined();
    }
  });

  it("swap the plain stove for any other model instead of improving it, for what selling and buying would cost", () => {
    expect(stoveUpgradeOf(plain)).toBeUndefined();
    expect(ALL_FURNITURE.filter(({ key }) => shopKeyOf(key) === plain.key)).toEqual([plain]);
    const swaps = swapsOf(plain);
    expect(swaps.map(({ to }) => to)).toEqual(models);
    for (const { to, price } of swaps) expect(price.amount, to.key).toBe(to.price.amount - plain.price.amount / 2);
  });

  // A swap keeps the level and only pays for the model, and selling gives back half of everything put into the stove:
  // if some model were dearer to improve, improving the cheapest one and then swapping it would make coins.
  it("custam o mesmo para evoluir em qualquer modelo", () => {
    const stepsOf = (first: Furniture) => {
      const second = stoveUpgradeOf(first)!;
      return [second.price, stoveUpgradeOf(second.to)!.price];
    };
    for (const model of models) expect(stepsOf(model), model.key).toEqual(stepsOf(models[0]));
  });

  it("are the same piece for the shop, and only the first one is on sale", () => {
    const improved = ALL_FURNITURE.filter((piece) => piece.kind === "stove" && !FURNITURE.includes(piece));
    expect(improved).toHaveLength(models.length * 2);
    for (const { key } of improved) expect(shopStoves).toContain(findFurniture(shopKeyOf(key)));
  });

  it("make every dish sooner, bigger and more profitable, and never spoil it earlier", () => {
    const profit = (r: (typeof RECIPES)[number]) => r.servings * r.pricePerServing - r.cost;
    for (const recipe of RECIPES) {
      expect(recipeAtStove(recipe, 0)).toEqual(recipe);
      for (const level of [1, 2, 3] as const) {
        const [before, after] = [recipeAtStove(recipe, level === 1 ? 0 : level === 2 ? 1 : 2), recipeAtStove(recipe, level)];
        expect(after.cookMs, recipe.key).toBeLessThan(before.cookMs);
        expect(after.servings, recipe.key).toBeGreaterThan(before.servings);
        expect(after.cost, recipe.key).toBeGreaterThanOrEqual(before.cost);
        expect(profit(after), recipe.key).toBeGreaterThan(profit(before));
        expect(after.cookMs + after.freshMs, recipe.key).toBe(recipe.cookMs + recipe.freshMs);
      }
    }
  });
});
