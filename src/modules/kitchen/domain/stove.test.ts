import { describe, expect, it } from "vitest";
import { findRecipe, recipeAtStove } from "@/modules/catalog";
import { DomainError, HOUR, MINUTE, addMs } from "@/shared/kernel";
import {
  chooseRecipe,
  clean,
  collect,
  completePrepStep,
  discard,
  emptyStove,
  rush,
  rushCost,
  stoveStatus,
  type Stove,
} from "./stove";

const t0 = new Date("2026-12-21T12:00:00Z");
// pao_de_queijo: 2 prep steps, level 1.
const recipe = findRecipe("pao_de_queijo")!;

function expectCode(fn: () => unknown, code: string) {
  try {
    fn();
  } catch (error) {
    expect(error).toBeInstanceOf(DomainError);
    expect((error as DomainError).code).toBe(code);
    return;
  }
  throw new Error(`expected ${code}`);
}

function cookingStove(now: Date): Stove {
  let stove = chooseRecipe(emptyStove("s1"), recipe.key, 1, now);
  for (let i = 0; i < recipe.prepSteps.length; i++) stove = completePrepStep(stove, 1, now).stove;
  return stove;
}

describe("stove lifecycle", () => {
  it("goes empty → preparing → cooking → ready → spoiled → empty", () => {
    let stove = emptyStove("s1");
    expect(stoveStatus(stove, t0)).toBe("empty");

    stove = chooseRecipe(stove, recipe.key, 1, t0);
    expect(stoveStatus(stove, t0)).toBe("preparing");

    const first = completePrepStep(stove, 1, t0);
    expect(first.cookingStarted).toBe(false);
    expect(stoveStatus(first.stove, t0)).toBe("preparing");

    const last = completePrepStep(first.stove, 1, t0);
    expect(last.cookingStarted).toBe(true);
    stove = last.stove;
    expect(stove.readyAt).toEqual(addMs(t0, recipe.cookMs));
    expect(stove.spoilsAt).toEqual(addMs(t0, recipe.cookMs + recipe.freshMs));

    const readyAt = stove.readyAt!;
    const spoilsAt = stove.spoilsAt!;
    expect(stoveStatus(stove, addMs(readyAt, -1))).toBe("cooking");
    expect(stoveStatus(stove, readyAt)).toBe("ready");
    expect(stoveStatus(stove, addMs(spoilsAt, -1))).toBe("ready");
    expect(stoveStatus(stove, spoilsAt)).toBe("spoiled");

    expectCode(() => collect(stove, 1, spoilsAt), "kitchen.not_ready");
    expect(stoveStatus(clean(stove, spoilsAt), spoilsAt)).toBe("empty");
  });

  it("collects a ready dish and empties the stove", () => {
    const stove = cookingStove(t0);
    const { stove: after, dish } = collect(stove, 1, stove.readyAt!);
    expect(dish).toEqual({
      recipeKey: recipe.key,
      servings: recipe.servings,
      pricePerServing: recipe.pricePerServing,
    });
    expect(after).toEqual(emptyStove("s1"));
  });

  it("cooks faster and serves more on an improved stove", () => {
    const improved = recipeAtStove(recipe, 3);
    let stove = chooseRecipe(emptyStove("s1"), recipe.key, 1, t0);
    for (let i = 0; i < recipe.prepSteps.length; i++) stove = completePrepStep(stove, 3, t0).stove;
    expect(stove.readyAt).toEqual(addMs(t0, recipe.cookMs * 0.8));
    // Ready sooner, but it spoils when it always did.
    expect(stove.spoilsAt).toEqual(addMs(t0, recipe.cookMs + recipe.freshMs));
    expect(collect(stove, 3, stove.readyAt!).dish.servings).toBe(improved.servings);
    expect(improved.servings).toBeGreaterThan(recipe.servings);
  });

  it("rejects invalid transitions", () => {
    const empty = emptyStove("s1");
    expectCode(() => completePrepStep(empty, 1, t0), "kitchen.not_preparing");
    expectCode(() => clean(empty, t0), "kitchen.not_spoiled");
    expectCode(() => chooseRecipe(empty, "nope", 99, t0), "kitchen.unknown_recipe");
    expectCode(() => chooseRecipe(empty, "feijoada", 1, t0), "kitchen.recipe_locked");

    const cooking = cookingStove(t0);
    expectCode(() => chooseRecipe(cooking, recipe.key, 1, t0), "kitchen.stove_busy");
    expectCode(() => completePrepStep(cooking, 1, t0), "kitchen.not_preparing");
  });
});

describe("discard", () => {
  it("empties a stove that is cooking or ready", () => {
    const stove = cookingStove(t0);
    expect(discard(stove, t0)).toEqual(emptyStove("s1"));
    expect(discard(stove, stove.readyAt!)).toEqual(emptyStove("s1"));
  });

  it("refuses an empty, preparing or spoiled stove", () => {
    const preparing = chooseRecipe(emptyStove("s1"), recipe.key, 1, t0);
    const spoiled = cookingStove(t0);
    expectCode(() => discard(emptyStove("s1"), t0), "kitchen.nothing_to_discard");
    expectCode(() => discard(preparing, t0), "kitchen.nothing_to_discard");
    expectCode(() => discard(spoiled, spoiled.spoilsAt!), "kitchen.nothing_to_discard");
  });
});

describe("rush", () => {
  it("costs one premium per started hour left, at least 1", () => {
    const feijoada = chooseRecipe(emptyStove("s2"), "feijoada", 10, t0);
    let stove = feijoada;
    for (let i = 0; i < 4; i++) stove = completePrepStep(stove, 1, t0).stove;

    const beforeReady = (ms: number) => addMs(stove.readyAt!, -ms);
    expect(rushCost(stove, beforeReady(5 * HOUR))).toBe(5);
    expect(rushCost(stove, beforeReady(HOUR))).toBe(1);
    expect(rushCost(stove, beforeReady(HOUR + 1))).toBe(2);
    expect(rushCost(cookingStove(t0), addMs(t0, 4 * MINUTE))).toBe(1);
  });

  it("makes the dish ready now and restarts the fresh window", () => {
    const now = addMs(t0, MINUTE);
    const { stove, premiumCost } = rush(cookingStove(t0), 1, now);
    expect(premiumCost).toBe(1);
    expect(stoveStatus(stove, now)).toBe("ready");
    expect(stove.spoilsAt).toEqual(addMs(now, recipe.freshMs));
  });

  it("only works while cooking", () => {
    const stove = cookingStove(t0);
    expectCode(() => rush(stove, 1, stove.readyAt!), "kitchen.not_cooking");
  });
});
