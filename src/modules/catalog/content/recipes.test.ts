import { describe, expect, it } from "vitest";
import { HOUR, MINUTE } from "@/shared/kernel/time";
import { ALL_RECIPES } from "..";
import type { Recipe } from "../types";
import { RECIPES } from "./recipes";

const profit = (r: Recipe) => r.pricePerServing - r.cost / r.servings;

/** Whoever has `better` never has a reason to cook `worse`. */
function dominates(better: Recipe, worse: Recipe): boolean {
  return (
    better.unlockLevel <= worse.unlockLevel &&
    profit(better) >= profit(worse) &&
    better.xpPerServing >= worse.xpPerServing &&
    better.servings >= worse.servings &&
    better.cookMs <= worse.cookMs &&
    better.freshMs >= worse.freshMs
  );
}

describe("recipes", () => {
  it("never unlocks a dish that is worse than one the player already has", () => {
    for (const worse of ALL_RECIPES) {
      const better = ALL_RECIPES.filter((r) => r !== worse && dominates(r, worse)).map((r) => r.key);
      expect(better, worse.key).toEqual([]);
    }
  });

  it("makes every new quick dish earn more per minute of stove than the one before, after coffee and juice", () => {
    // Half a minute between batches: nobody serves and starts again at once.
    const perMinute = (r: Recipe) => (r.servings * r.pricePerServing - r.cost) / (r.cookMs / MINUTE + 0.5);
    const quick = RECIPES.filter((r) => r.style === "quick" && r.unlockLevel > 2).sort((a, b) => a.unlockLevel - b.unlockLevel);
    quick.slice(1).forEach((dish, i) => {
      expect(perMinute(dish), `${dish.key} after ${quick[i].key}`).toBeGreaterThan(perMinute(quick[i]));
    });
  });

  it("starts with the two dishes of the tutorial and offers every style at level 2", () => {
    expect(RECIPES.filter((r) => r.unlockLevel === 1).map((r) => r.key)).toEqual(["cafe_coado", "pao_de_queijo"]);
    expect(new Set(RECIPES.filter((r) => r.unlockLevel === 2).map((r) => r.style)).size).toBe(3);
  });

  it("always profits when sold out", () => {
    for (const r of ALL_RECIPES) expect(r.servings * r.pricePerServing, r.key).toBeGreaterThan(r.cost);
  });

  it("lets who plays once a day leave a batch on the stove, with hours to spare", () => {
    for (const r of ALL_RECIPES.filter((r) => r.style === "batch")) {
      expect(r.cookMs + r.freshMs, r.key).toBeGreaterThanOrEqual(30 * HOUR);
    }
  });

  it("gives more XP as the levels go by, and more in the specials, which make few servings", () => {
    const average = (dishes: Recipe[]) => dishes.reduce((sum, r) => sum + r.xpPerServing, 0) / dishes.length;
    const between = (from: number, to: number) => average(RECIPES.filter((r) => r.unlockLevel >= from && r.unlockLevel <= to));
    const steps = [between(1, 9), between(10, 18), between(19, 27), between(28, 36), between(37, 42)];
    expect(steps).toEqual(steps.toSorted((a, b) => a - b));
    const isSpecial = (r: Recipe) => r.style === "special";
    expect(average(RECIPES.filter(isSpecial))).toBeGreaterThan(average(RECIPES.filter((r) => !isSpecial(r))));
  });
});
