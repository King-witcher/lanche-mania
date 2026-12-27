import { describe, expect, it } from "vitest";
import type { SyncSummary } from "../../application/contracts/snapshot";
import { syncToasts } from "./sync-summary";

const quiet: SyncSummary = { customersServed: 0, coinsEarned: 0, xpEarned: 0, starVisitor: null, sales: [] };
const sold = (servings: number, pricePerServing: number): SyncSummary => ({
  ...quiet,
  customersServed: servings,
  coinsEarned: servings * pricePerServing,
  xpEarned: servings,
  sales: [{ recipeKey: "cafe", servings, pricePerServing, xpPerServing: 1 }],
});

describe("syncToasts", () => {
  it("says nothing when the scene shows every customer, or nobody came", () => {
    expect(syncToasts(sold(8, 2), 0)).toEqual([]);
    expect(syncToasts(quiet, 0)).toEqual([]);
  });

  it("counts only the sales nobody will act out", () => {
    expect(syncToasts(sold(108, 2), 0)).toEqual([
      { text: "Enquanto você estava fora: 100 clientes comeram • +200 moedas • +100 XP", tone: "success" },
    ]);
  });
});
