import { describe, expect, it } from "vitest";
import { awaySummaryLines } from "./sync-summary";

const quiet = { customersServed: 0, customersMissed: 0, coinsEarned: 0, xpEarned: 0, starsChange: 0, sales: [] };
const sold = (servings: number, pricePerServing: number) => ({
  ...quiet,
  customersServed: servings,
  coinsEarned: servings * pricePerServing,
  xpEarned: servings,
  sales: [{ recipeKey: "cafe", servings, pricePerServing, xpPerServing: 1 }],
});

describe("awaySummaryLines", () => {
  it("says nothing when the scene shows every customer", () => {
    expect(awaySummaryLines({ ...sold(8, 2), customersMissed: 2, starsChange: 0.1 }, 0)).toEqual([]);
  });

  it("counts only the sales nobody will act out", () => {
    expect(awaySummaryLines(sold(108, 2), 0)).toEqual([
      "Enquanto você estava fora: 100 clientes comeram • +200 moedas • +100 XP",
    ]);
  });

  it("names the empty counter as the cause of a reputation loss, and tells how to avoid it", () => {
    expect(awaySummaryLines({ ...quiet, customersMissed: 30, starsChange: -0.5 }, 0)).toEqual([
      "30 clientes foram embora: o balcão estava vazio • reputação −0,5 ★",
      expect.stringContaining("feche a lanchonete"),
    ]);
  });
});
