import { describe, expect, it } from "vitest";
import { snapshotWith } from "../guide/snapshot-fixture";
import { menuOf } from "./order-limit";

describe("menuOf", () => {
  it("lists each dish once, from the counter with the most of it, and no empty counter", () => {
    const { counters } = snapshotWith({
      counters: [{}, { recipeKey: "cafe_coado", servings: 4 }, { recipeKey: "pao_de_queijo", servings: 9 }, { recipeKey: "cafe_coado", servings: 30 }],
    }).kitchen;
    expect(menuOf(counters).map(({ id }) => id)).toEqual(["counter-3", "counter-2"]);
  });
});
