import { describe, expect, it } from "vitest";
import { NOW, snapshotWith } from "../guide/snapshot-fixture";
import type { VisitSnapshot } from "../../application/visit-snapshot";
import { visitClick } from "./visit-click";

const HOUR = 3_600_000;
const batch = { recipeKey: "cafe_coado" as const, cookingStartedAt: NOW - 9 * HOUR };
const cafe = snapshotWith({
  stoves: [{}, { ...batch, readyAt: NOW - HOUR, spoilsAt: NOW + HOUR }, { ...batch, readyAt: NOW - 8 * HOUR, spoilsAt: NOW - HOUR }],
  counters: [{}, { recipeKey: "cafe_coado", servings: 10 }],
  chairs: 1,
  idleChairs: 1,
});
const host = { isResident: false } as VisitSnapshot["host"];
const visit = (helpsLeft: number, messes: VisitSnapshot["messes"] = []) => ({ ...cafe, messes, allowance: { helpsLeft } as VisitSnapshot["allowance"], host });
const click = (itemId: string) => visitClick(itemId, visit(3), NOW);

describe("visitClick", () => {
  it("cleans only a spoiled dish and orders only from a counter with food", () => {
    expect(["stove-0", "stove-1", "stove-2"].map(click)).toEqual(["look", "look", "clean"]);
    expect(["counter-0", "counter-1"].map(click)).toEqual(["look", "order"]);
  });

  it("only looks at the food of a resident", () => {
    const toResident = { ...visit(0), host: { ...host, isResident: true } };
    expect(["counter-1", "chair-0"].map((itemId) => visitClick(itemId, toResident, NOW))).toEqual(["look", "sit"]);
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
    const clicks = (helpsLeft: number) => ["table-0", "chair-0", "mess-2"].map((itemId) => visitClick(itemId, visit(helpsLeft, messes), NOW));
    expect(clicks(1)).toEqual(["tidy", "sit", "tidy"]);
    expect(clicks(0)).toEqual(["sit", "sit", "tidy"]);
  });
});
