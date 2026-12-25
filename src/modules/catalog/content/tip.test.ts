import { describe, expect, it } from "vitest";
import { withTip } from "./tip";

describe("withTip", () => {
  it("raises coins and XP by the same factor, always in whole numbers, and keeps the rest of the sale", () => {
    const sale = { recipeKey: "cafe_coado", servings: 7, pricePerServing: 30, xpPerServing: 10 };
    expect(withTip(sale, 1)).toEqual(sale);
    expect(withTip(sale, 1.22)).toEqual({ ...sale, pricePerServing: 37, xpPerServing: 12 });
  });
});
