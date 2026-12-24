import { describe, expect, it } from "vitest";
import type { NeighborActionView } from "@/modules/social";
import { mergeOrders } from "./neighbor-notices";

const order = (visitorId: string, recipeKey: string): NeighborActionView => ({ visitorId, kind: "order", recipeKey, servings: 1, coins: 30, hostXp: 10, createdAt: 0 });
const help: NeighborActionView = { visitorId: "ana", kind: "help_clean", recipeKey: null, servings: 0, coins: 0, hostXp: 0, createdAt: 0 };

describe("mergeOrders", () => {
  it("adds up the same dish by the same person, and nothing else", () => {
    const merged = mergeOrders([order("ana", "coxinha"), help, order("ana", "coxinha"), order("bia", "coxinha"), order("ana", "brigadeiro"), help]);
    expect(merged.map(({ visitorId, kind, servings }) => [visitorId, kind, servings])).toEqual([
      ["ana", "order", 2],
      ["ana", "help_clean", 0],
      ["bia", "order", 1],
      ["ana", "order", 1],
      ["ana", "help_clean", 0],
    ]);
    expect(merged[0]).toMatchObject({ coins: 60, hostXp: 20 });
  });
});
