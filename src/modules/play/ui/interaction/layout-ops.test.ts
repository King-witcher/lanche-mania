import type { CafeView, PlacedItemView } from "@/modules/cafe/client";
import { describe, expect, it } from "vitest";
import { NOW, snapshotWith } from "../guide/snapshot-fixture";
import { applyLayoutOps, enqueueOp, undoStep, unsavedCost, withDecor, type LayoutOp } from "./layout-ops";

const chair = (id: string, x: number, y: number): PlacedItemView => ({ id, furnitureKey: "cadeira_madeira", kind: "chair", x, y, rotation: 0 });
const cafe = (...items: PlacedItemView[]): CafeView => ({ ...snapshotWith({}).cafe, items });
const move = (opId: number, itemId: string, x: number, y = 0): LayoutOp => ({ opId, type: "move", itemId, x, y, rotation: 0 });
const buy = (opId: number, x: number): LayoutOp => ({ opId, type: "buy", furnitureKey: "cadeira_madeira", x, y: 0, rotation: 0 });

describe("applyLayoutOps", () => {
  it("shows moves, purchases and sales in order", () => {
    const after = applyLayoutOps(cafe(chair("a", 0, 0), chair("b", 1, 0)), [move(1, "a", 5), { opId: 2, type: "sell", itemId: "b" }, buy(3, 1)]);
    expect(after.items.map(({ x }) => x)).toEqual([5, 1]);
  });

  it("decorates the room with a purchase still on its way", () => {
    const plant: LayoutOp = { opId: 1, type: "buy", furnitureKey: "vaso_planta", x: 1, y: 0, rotation: 0 };
    expect(withDecor(applyLayoutOps(cafe(), [plant]), NOW).decor.groups.decor.pieces).toBe(1);
  });

  it("does not show a purchase twice when the server already returned it", () => {
    expect(applyLayoutOps(cafe(chair("real", 1, 0)), [buy(1, 1)]).items).toHaveLength(1);
  });
});

describe("the chest", () => {
  const store: LayoutOp = { opId: 1, type: "store", itemId: "a" };
  const takeOut: LayoutOp = { opId: 2, type: "take-out", furnitureKey: "cadeira_madeira", x: 7, y: 0, rotation: 0 };

  it("moves a piece in and back out", () => {
    const stored = applyLayoutOps(cafe(chair("a", 0, 0)), [store]);
    expect(stored.items).toEqual([]);
    expect(stored.stored).toEqual([{ furnitureKey: "cadeira_madeira", quantity: 1 }]);

    const back = applyLayoutOps(cafe(chair("a", 0, 0)), [store, takeOut]);
    expect(back.items).toMatchObject([{ x: 7 }]);
    expect(back.stored).toEqual([]);
  });

  it("does not count twice what the server already answered", () => {
    const saved = { ...cafe(chair("real", 7, 0)), stored: [{ furnitureKey: "cadeira_madeira", quantity: 1 }] };
    expect(applyLayoutOps(saved, [store, takeOut])).toEqual(saved);
  });

  it("sells from the chest once, even when the server already answered", () => {
    const withChairs = (quantity: number) => ({ ...cafe(), stored: [{ furnitureKey: "cadeira_madeira", quantity }] });
    const sell: LayoutOp = { opId: 1, type: "sell-stored", furnitureKey: "cadeira_madeira", count: 2, inChest: 3 };
    expect(applyLayoutOps(withChairs(3), [sell]).stored).toEqual([{ furnitureKey: "cadeira_madeira", quantity: 1 }]);
    expect(applyLayoutOps(withChairs(1), [sell]).stored).toEqual([{ furnitureKey: "cadeira_madeira", quantity: 1 }]);
    expect(applyLayoutOps(withChairs(3), [{ ...sell, count: 3 }]).stored).toEqual([]);
  });

  it("costs nothing to take out", () => {
    expect(unsavedCost([takeOut], "coins")).toBe(0);
  });
});

describe("a chair dropped on another", () => {
  const gala = { furnitureKey: "cadeira_gala", x: 0, y: 0, rotation: 0, replacesId: "a" } as const;
  const room = { ...cafe(chair("a", 0, 0)), stored: [{ furnitureKey: "cadeira_gala", quantity: 2 }] };

  it("trades places with the one from the chest", () => {
    const after = applyLayoutOps(room, [{ opId: 1, type: "take-out", ...gala }]);
    expect(after.items).toMatchObject([{ furnitureKey: "cadeira_gala", x: 0 }]);
    expect(after.stored).toEqual([{ furnitureKey: "cadeira_gala", quantity: 1 }, { furnitureKey: "cadeira_madeira", quantity: 1 }]);
  });

  it("keeps the old one in the chest when the new one was bought", () => {
    const after = applyLayoutOps(cafe(chair("a", 0, 0)), [{ opId: 1, type: "buy", ...gala }]);
    expect(after.stored).toEqual([{ furnitureKey: "cadeira_madeira", quantity: 1 }]);
  });
});

describe("enqueueOp", () => {
  it("sends only the last of several moves of the same item, never touching the one in flight", () => {
    const ops = [move(1, "a", 1), move(2, "a", 2), move(3, "a", 3)].reduce<LayoutOp[]>(enqueueOp, []);
    expect(ops.map(({ opId }) => opId)).toEqual([1, 3]);
  });

  it("keeps the order between different items: one may need the spot the other left", () => {
    const ops = [move(1, "x", 9), move(2, "a", 1), move(3, "b", 0), move(4, "a", 2)].reduce<LayoutOp[]>(enqueueOp, []);
    expect(ops).toHaveLength(4);
  });
});

it("unsavedCost adds up purchases of that currency", () => {
  expect(unsavedCost([buy(1, 1), move(2, "a", 1), buy(3, 2)], "coins")).toBe(500);
  expect(unsavedCost([buy(1, 1)], "premium")).toBe(0);
});

describe("undoStep", () => {
  it("goes back one change at a time", () => {
    const history = [{ itemId: "a", x: 0, y: 0, rotation: 0 as const }, { itemId: "a", x: 1, y: 0, rotation: 0 as const }];
    expect(undoStep(cafe(chair("a", 2, 0)), history)).toMatchObject({ itemId: "a", placement: { x: 1 }, rest: [history[0]] });
  });

  it("skips items that were sold and spots that were taken", () => {
    const history = [{ itemId: "a", x: 0, y: 0, rotation: 0 as const }, { itemId: "sold", x: 4, y: 0, rotation: 0 as const }];
    expect(undoStep(cafe(chair("a", 2, 0)), history)?.itemId).toBe("a");
    expect(undoStep(cafe(chair("a", 2, 0), chair("b", 0, 0)), history)).toBeNull();
  });
});
