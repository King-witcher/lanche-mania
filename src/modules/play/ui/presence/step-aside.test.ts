import { describe, expect, it } from "vitest";
import type { PlacedItemView } from "@/modules/cafe/client";
import { stepAside } from "./step-aside";

const chair: PlacedItemView = { id: "chair", furnitureKey: "cadeira_madeira", kind: "chair", x: 3, y: 4, rotation: 0 };
const counter: PlacedItemView = { id: "counter", furnitureKey: "balcao_madeira", kind: "counter", x: 5, y: 1, rotation: 0 };
const table: PlacedItemView = { id: "table", furnitureKey: "mesa_quadrada", kind: "table", x: 3, y: 5, rotation: 0 };
const at = (x: number, y: number) => ({ path: [{ x: 1, y: 1 }, { x, y }] });

describe("stepAside", () => {
  it("leaves alone who stands on the floor, or sits at a table", () => {
    const cafe = { size: 10, items: [chair, table, counter] };
    expect(stepAside(cafe, at(6, 6))).toBeNull();
    expect(stepAside(cafe, at(3, 4))).toBeNull();
  });

  it("moves who has a piece on top of them to a tile right beside it", () => {
    const cell = stepAside({ size: 10, items: [chair, counter] }, at(3, 4))!;
    expect(Math.abs(cell.x - 3) + Math.abs(cell.y - 4)).toBe(1);
  });
});
