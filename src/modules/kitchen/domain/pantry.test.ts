import { describe, expect, it } from "vitest";
import { stockUp, takePotion } from "./pantry";
import { seasoningByKey } from "./seasoning";

const HERBS = seasoningByKey("cheiro_verde");

describe("stockUp", () => {
  it("adds the servings of each jar to what was left, and charges every jar", () => {
    const { pantry, price } = stockUp({ cheiro_verde: 7 }, HERBS.key, 5, HERBS.unlockLevel);
    expect(pantry).toEqual({ cheiro_verde: 7 + 5 * HERBS.servings });
    expect(price).toEqual({ currency: "coins", amount: 5 * HERBS.price.amount });
  });

  it("refuses what is locked, unknown or not a whole amount", () => {
    expect(() => stockUp({}, HERBS.key, 1, HERBS.unlockLevel - 1)).toThrow("kitchen.supply_locked");
    expect(() => stockUp({}, "sal", 1, 30)).toThrow("kitchen.unknown_supply");
    for (const count of [0, -1, 1.5]) expect(() => stockUp({}, HERBS.key, count, 30)).toThrow("kitchen.invalid_quantity");
  });
});

describe("takePotion", () => {
  it("uses one, and only a potion that is there", () => {
    expect(takePotion({ pocao_ligeira: 2 }, "pocao_ligeira").pantry).toEqual({ pocao_ligeira: 1 });
    expect(() => takePotion({ pocao_ligeira: 0 }, "pocao_ligeira")).toThrow("kitchen.out_of_potions");
    expect(() => takePotion({ cheiro_verde: 50 }, "cheiro_verde")).toThrow("kitchen.unknown_supply");
  });
});
