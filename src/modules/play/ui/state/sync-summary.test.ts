import { describe, expect, it } from "vitest";
import type { SyncSummary } from "../../application/snapshot";
import { syncToasts } from "./sync-summary";

const quiet: SyncSummary = {
  customersServed: 0,
  customersMissed: 0,
  customersForgiven: 0,
  coinsEarned: 0,
  xpEarned: 0,
  starsChange: 0,
  closedBecause: null,
  starVisitor: null,
  sales: [],
};
const sold = (servings: number, pricePerServing: number): SyncSummary => ({
  ...quiet,
  customersServed: servings,
  coinsEarned: servings * pricePerServing,
  xpEarned: servings,
  sales: [{ recipeKey: "cafe", servings, pricePerServing, xpPerServing: 1 }],
});

describe("syncToasts", () => {
  it("says nothing when the scene shows every customer", () => {
    expect(syncToasts({ ...sold(8, 2), customersMissed: 2, starsChange: 0.1 }, 0)).toEqual([]);
  });

  it("counts only the sales nobody will act out", () => {
    expect(syncToasts(sold(108, 2), 0)).toEqual([
      { text: "Enquanto você estava fora: 100 clientes comeram • +200 moedas • +100 XP", tone: "success" },
    ]);
  });

  it("shows a reputation loss as bad news, with its cause, and tells how to avoid it", () => {
    expect(syncToasts({ ...quiet, customersMissed: 30, starsChange: -0.5 }, 0)).toEqual([
      { text: "30 clientes foram embora: o balcão estava vazio • reputação −0,5 ★", tone: "error" },
      { text: expect.stringContaining("agende o fechamento"), tone: "info" },
    ]);
  });

  it("joins the loss and the closing in one toast, even with the player there", () => {
    const reopening = { text: expect.stringContaining("toque na porta"), tone: "info" };
    expect(syncToasts({ ...quiet, customersMissed: 1, closedBecause: "reputation_limit" }, 0)).toEqual([
      { text: "1 cliente foi embora sem comer, e a lanchonete fechou", tone: "error" },
      reopening,
    ]);
    expect(syncToasts({ ...quiet, customersMissed: 196, starsChange: -2, closedBecause: "reputation_limit" }, 0)).toEqual([
      { text: "196 clientes foram embora sem comer, e a lanchonete fechou • reputação −2 ★", tone: "error" },
      reopening,
    ]);
  });

  it("tells a beginner what an empty counter will cost later", () => {
    expect(syncToasts({ ...quiet, customersForgiven: 30 }, 0)).toEqual([
      { text: "30 clientes não acharam comida. Você está começando, então a sua nota não caiu.", tone: "info" },
      { text: expect.stringContaining("agende o fechamento"), tone: "info" },
    ]);
  });

  it("does not make a loss of a closing the player asked for", () => {
    expect(syncToasts({ ...quiet, closedBecause: "scheduled" }, 0).map(({ tone }) => tone)).toEqual(["info"]);
  });
});
