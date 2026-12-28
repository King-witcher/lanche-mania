import { describe, expect, it } from "vitest";
import { NOW, snapshotWith } from "../guide/snapshot-fixture";
import type { VisitSnapshot } from "../../application/contracts/visit-snapshot";
import { visitClick } from "./visit-click";

const cafe = snapshotWith({
  stoves: [{}, { recipeKey: "cafe_coado", cookingStartedAt: NOW - 2, readyAt: NOW - 1 }],
  counters: [{}, { recipeKey: "cafe_coado", servings: 10 }],
  chairs: 1,
  idleChairs: 1,
});
const visit = (helpsLeft: number, messes: VisitSnapshot["messes"] = []) => ({ ...cafe, messes, allowance: { helpsLeft } as VisitSnapshot["allowance"] });
const click = (itemId: string) => visitClick(itemId, visit(3));

describe("visitClick", () => {
  it("only looks at the stoves, and orders only from a counter with food", () => {
    expect(["stove-0", "stove-1"].map(click)).toEqual(["look", "look"]);
    expect(["counter-0", "counter-1"].map(click)).toEqual(["look", "order"]);
  });

  it("sits on a chair that is a seat, or at a table that has one", () => {
    expect(["chair-0", "table-0"].map(click)).toEqual(["sit", "sit"]);
    expect(["idle-chair-0", "table-1"].map(click)).toEqual(["look", "look"]);
  });

  it("tidies a dirty table before sitting at it, unless there are no helps left", () => {
    const messes: VisitSnapshot["messes"] = [
      { slot: 1, on: "table", tableId: "table-0" },
      { slot: 2, on: "floor", cell: { x: 1, y: 1 } },
    ];
    const clicks = (helpsLeft: number) => ["table-0", "chair-0", "mess-2"].map((itemId) => visitClick(itemId, visit(helpsLeft, messes)));
    expect(clicks(1)).toEqual(["tidy", "sit", "tidy"]);
    expect(clicks(0)).toEqual(["sit", "sit", "tidy"]);
  });
});
