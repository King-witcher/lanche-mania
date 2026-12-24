import { describe, expect, it } from "vitest";
import { NOW, snapshotWith } from "../guide/snapshot-fixture";
import { visitClick } from "./visit-click";

const HOUR = 3_600_000;
const batch = { recipeKey: "cafe_coado" as const, cookingStartedAt: NOW - 9 * HOUR };
const cafe = snapshotWith({
  stoves: [{}, { ...batch, readyAt: NOW - HOUR, spoilsAt: NOW + HOUR }, { ...batch, readyAt: NOW - 8 * HOUR, spoilsAt: NOW - HOUR }],
  counters: [{}, { recipeKey: "cafe_coado", servings: 10 }],
  chairs: 1,
  idleChairs: 1,
});
const click = (itemId: string) => visitClick(itemId, cafe, NOW);

describe("visitClick", () => {
  it("cleans only a spoiled dish and orders only from a counter with food", () => {
    expect(["stove-0", "stove-1", "stove-2"].map(click)).toEqual(["look", "look", "clean"]);
    expect(["counter-0", "counter-1"].map(click)).toEqual(["look", "order"]);
  });

  it("sits on a chair that is a seat, or at a table that has one", () => {
    expect(["chair-0", "table-0"].map(click)).toEqual(["sit", "sit"]);
    expect(["idle-chair-0", "table-1"].map(click)).toEqual(["look", "look"]);
  });
});
