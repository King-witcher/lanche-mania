import { describe, expect, it } from "vitest";
import { HOUR, MINUTE } from "@/shared/kernel/time";
import type { Recipe } from "../types";
import { xpPerServing } from "./progression";
import { RECIPES } from "./recipes";

/** Whoever has `better` never has a reason to cook `worse`. */
function dominates(better: Recipe, worse: Recipe): boolean {
  return (
    better.unlockLevel <= worse.unlockLevel &&
    better.pricePerServing - better.cost / better.servings >= worse.pricePerServing - worse.cost / worse.servings &&
    better.servings >= worse.servings &&
    better.cookMs <= worse.cookMs &&
    better.freshMs >= worse.freshMs
  );
}

describe("recipes", () => {
  it("never unlocks a dish that is worse than one the player already has", () => {
    for (const worse of RECIPES) {
      const better = RECIPES.filter((r) => r !== worse && dominates(r, worse)).map((r) => r.key);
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

  it("offers more than one style from the first level", () => {
    const styles = new Set(RECIPES.filter((r) => r.unlockLevel === 1).map((r) => r.style));
    expect(styles.size).toBe(3);
  });

  it("always profits when sold out", () => {
    for (const r of RECIPES) expect(r.servings * r.pricePerServing, r.key).toBeGreaterThan(r.cost);
  });

  it("lets who plays once a day leave a batch on the stove, with hours to spare", () => {
    for (const r of RECIPES.filter((r) => r.style === "batch")) {
      expect(r.cookMs + r.freshMs, r.key).toBeGreaterThanOrEqual(30 * HOUR);
    }
  });

  it("gives more XP per serving every 10 levels", () => {
    const xpAt = (unlockLevel: number) => xpPerServing({ unlockLevel });
    expect([1, 10, 11, 20, 21, 30].map(xpAt)).toEqual([1, 1, 2, 2, 3, 3]);
  });
});
