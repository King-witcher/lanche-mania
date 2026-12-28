import { describe, expect, it } from "vitest";
import { EVENT_COLLECTIONS, findRecipe, type Potion, recipeAtStove } from "@/modules/catalog";
import { DomainError, HOUR, MINUTE, SECOND, addMs } from "@/shared/kernel";
import { chooseRecipe, clean, collect, discard, emptyStove, rush, rushCost, speedUp, stoveStatus, type Stove } from "./stove";

const t0 = new Date("2026-12-21T12:00:00Z");
const LEVEL_1 = { playerLevel: 1, stoveLevel: 0 } as const;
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
  return chooseRecipe(emptyStove("s1"), recipe.key, LEVEL_1, now);
}

describe("stove lifecycle", () => {
  it("goes empty → cooking → ready → spoiled → empty", () => {
    let stove = emptyStove("s1");
    expect(stoveStatus(stove, t0)).toBe("empty");

    stove = chooseRecipe(stove, recipe.key, LEVEL_1, t0);
    expect(stoveStatus(stove, t0)).toBe("cooking");
    expect(stove.readyAt).toEqual(addMs(t0, recipe.cookMs));
    expect(stove.spoilsAt).toEqual(addMs(t0, recipe.cookMs + recipe.freshMs));

    const readyAt = stove.readyAt!;
    const spoilsAt = stove.spoilsAt!;
    expect(stoveStatus(stove, addMs(readyAt, -1))).toBe("cooking");
    expect(stoveStatus(stove, readyAt)).toBe("ready");
    expect(stoveStatus(stove, addMs(spoilsAt, -1))).toBe("ready");
    expect(stoveStatus(stove, spoilsAt)).toBe("spoiled");

    expectCode(() => collect(stove, 0, spoilsAt), "kitchen.not_ready");
    expect(stoveStatus(clean(stove, spoilsAt), spoilsAt)).toBe("empty");
  });

  it("collects a ready dish and empties the stove", () => {
    const stove = cookingStove(t0);
    const { stove: after, dish } = collect(stove, 0, stove.readyAt!);
    expect(dish).toEqual({
      recipeKey: recipe.key,
      servings: recipe.servings,
      pricePerServing: recipe.pricePerServing,
    });
    expect(after).toEqual(emptyStove("s1"));
  });

  it("cooks faster and serves more on an improved stove", () => {
    const improved = recipeAtStove(recipe, 3);
    const stove = chooseRecipe(emptyStove("s1"), recipe.key, { playerLevel: 1, stoveLevel: 3 }, t0);
    expect(stove.readyAt).toEqual(addMs(t0, recipe.cookMs * 0.7));
    // Ready sooner, but it spoils when it always did.
    expect(stove.spoilsAt).toEqual(addMs(t0, recipe.cookMs + recipe.freshMs));
    expect(collect(stove, 3, stove.readyAt!).dish.servings).toBe(improved.servings);
    expect(improved.servings).toBeGreaterThan(recipe.servings);
  });

  it("rejects invalid transitions", () => {
    const empty = emptyStove("s1");
    expectCode(() => clean(empty, t0), "kitchen.not_spoiled");
    expectCode(() => chooseRecipe(empty, "nope", { playerLevel: 99, stoveLevel: 0 }, t0), "kitchen.unknown_recipe");
    expectCode(() => chooseRecipe(empty, "feijoada", LEVEL_1, t0), "kitchen.recipe_locked");

    const cooking = cookingStove(t0);
    expectCode(() => chooseRecipe(cooking, recipe.key, LEVEL_1, t0), "kitchen.stove_busy");
  });
});

describe("discard", () => {
  it("empties a stove that is cooking or ready", () => {
    const stove = cookingStove(t0);
    expect(discard(stove, t0)).toEqual(emptyStove("s1"));
    expect(discard(stove, stove.readyAt!)).toEqual(emptyStove("s1"));
  });

  it("refuses an empty or spoiled stove", () => {
    const spoiled = cookingStove(t0);
    expectCode(() => discard(emptyStove("s1"), t0), "kitchen.nothing_to_discard");
    expectCode(() => discard(spoiled, spoiled.spoilsAt!), "kitchen.nothing_to_discard");
  });
});

describe("rush", () => {
  it("costs one premium per started hour left, at least 1", () => {
    const stove = chooseRecipe(emptyStove("s2"), "feijoada", { playerLevel: 10, stoveLevel: 0 }, t0);

    const beforeReady = (ms: number) => addMs(stove.readyAt!, -ms);
    expect(rushCost(stove, beforeReady(5 * HOUR))).toBe(5);
    expect(rushCost(stove, beforeReady(HOUR))).toBe(1);
    expect(rushCost(stove, beforeReady(HOUR + 1))).toBe(2);
    expect(rushCost(cookingStove(t0), addMs(t0, 4 * MINUTE))).toBe(1);
  });

  it("makes the dish ready now and restarts the fresh window", () => {
    const now = addMs(t0, MINUTE);
    const { stove, premiumCost } = rush(cookingStove(t0), { amount: "all", level: 0 }, now);
    expect(premiumCost).toBe(1);
    expect(stoveStatus(stove, now)).toBe("ready");
    expect(stove.spoilsAt).toEqual(addMs(now, recipe.freshMs));
  });

  it("takes one whole hour off for one premium, and the dish stays fresh for as long", () => {
    const before = chooseRecipe(emptyStove("s2"), "feijoada", { playerLevel: 10, stoveLevel: 0 }, t0);
    const now = addMs(before.readyAt!, -(3 * HOUR + 20 * MINUTE));
    const { stove, premiumCost } = rush(before, { amount: "hour", level: 0 }, now);
    expect(premiumCost).toBe(1);
    expect(stove.readyAt).toEqual(addMs(now, 2 * HOUR + 20 * MINUTE));
    expect(stove.spoilsAt!.getTime() - stove.readyAt!.getTime()).toBe(before.spoilsAt!.getTime() - before.readyAt!.getTime());
  });

  it("finishes the dish when there is no whole hour left to take", () => {
    const now = addMs(t0, MINUTE);
    const { stove, premiumCost } = rush(cookingStove(t0), { amount: "hour", level: 0 }, now);
    expect(premiumCost).toBe(1);
    expect(stoveStatus(stove, now)).toBe("ready");
  });

  it("only works while cooking", () => {
    const stove = cookingStove(t0);
    expectCode(() => rush(stove, { amount: "all", level: 0 }, stove.readyAt!), "kitchen.not_cooking");
  });
});

describe("potion", () => {
  const potion = (savesMs: number): Potion => ({
    kind: "potion",
    key: "test",
    name: "Test",
    unlockLevel: 1,
    price: { currency: "coins", amount: 1 },
    savesMs,
    visual: { sprite: "" },
  });
  const half = recipe.cookMs / 2;

  it("takes its time off, and the dish still spoils when it would", () => {
    const before = cookingStove(t0);
    const after = speedUp(before, potion(half - SECOND), t0);
    expect(after.readyAt).toEqual(addMs(before.readyAt!, SECOND - half));
    expect(after.spoilsAt).toEqual(before.spoilsAt);
  });

  it("takes at most half of the cooking, and never more than what is left", () => {
    const before = cookingStove(t0);
    expect(speedUp(before, potion(HOUR), t0).readyAt).toEqual(addMs(t0, half));
    const almostDone = addMs(before.readyAt!, -SECOND);
    expect(speedUp(before, potion(HOUR), almostDone).readyAt).toEqual(almostDone);
  });

  it("works once per batch, and only while cooking", () => {
    const used = speedUp(cookingStove(t0), potion(SECOND), t0);
    expectCode(() => speedUp(used, potion(SECOND), t0), "kitchen.potion_already_used");
    expectCode(() => speedUp(emptyStove("s1"), potion(SECOND), t0), "kitchen.not_cooking");
    expect(speedUp(cookingStove(t0), potion(SECOND), t0).potionKey).toBe("test");
    expect(collect(used, 0, used.readyAt!).stove.potionKey).toBeNull();
  });
});

describe("dish of an event", () => {
  const event = EVENT_COLLECTIONS.find(({ recipes }) => recipes.length > 0)!;
  const { key, cookMs } = event.recipes[0];
  const opens = new Date(event.startsAt);
  const ends = new Date(event.endsAt);
  const cookAt = (now: Date) => chooseRecipe(emptyStove("s1"), key, { playerLevel: 99, stoveLevel: 0 }, now);

  it("only goes on the fire while the event lasts", () => {
    expectCode(() => cookAt(addMs(opens, -1)), "kitchen.event_over");
    expect(cookAt(opens).recipeKey).toBe(key);
    expectCode(() => cookAt(ends), "kitchen.event_over");
  });

  it("is still served when it gets ready after the event", () => {
    const stove = cookAt(addMs(ends, -1));
    expect(collect(stove, 0, addMs(ends, cookMs)).dish.recipeKey).toBe(key);
  });
});
