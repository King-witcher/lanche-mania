import { STARTING_STATE, type Rotation } from "@/modules/catalog";
import { describe, expect, it } from "vitest";
import { cellsAround, countSeats, seating } from "./seats";
import type { PlacedItem } from "./types";

let nextId = 0;
const item = (furnitureKey: string, x: number, y: number, rotation: Rotation = 0): PlacedItem => ({
  id: String(nextId++),
  furnitureKey,
  x,
  y,
  rotation,
});
// Chair rotation tells where it faces: 0 → +y, 90 → +x, 180 → −y, 270 → −x.
const chair = (x: number, y: number, rotation: Rotation) => item("cadeira_madeira", x, y, rotation);
const counter = item("balcao_madeira", 0, 0);
const layout = (...items: PlacedItem[]) => ({ size: 10, items: [counter, ...items] });
const problemOf = (l: ReturnType<typeof layout>, chairId: string) => {
  const status = seating(l).chairs.get(chairId);
  return status?.seat ? null : status?.problem;
};

describe("seating", () => {
  it("counts all four chairs facing a table with room around them", () => {
    const l = layout(item("mesa_quadrada", 5, 5), chair(4, 5, 90), chair(6, 5, 270), chair(5, 4, 0), chair(5, 6, 180));
    expect(countSeats(l)).toBe(4);
  });

  it("counts six chairs around two tables side by side", () => {
    const tables = [item("mesa_quadrada", 4, 5), item("mesa_quadrada", 5, 5)];
    const ends = [chair(3, 5, 90), chair(6, 5, 270)];
    const sides = [chair(4, 4, 0), chair(5, 4, 0), chair(4, 6, 180), chair(5, 6, 180)];
    expect(countSeats(layout(...tables, ...ends, ...sides))).toBe(6);
  });

  it("needs the chair to face the table, not just touch it", () => {
    const back = chair(4, 5, 270);
    const l = layout(item("mesa_quadrada", 5, 5), back);
    expect(problemOf(l, back.id)).toBe("not_facing");
  });

  it("ignores loose chairs", () => {
    const loose = chair(1, 8, 0);
    expect(problemOf(layout(item("mesa_quadrada", 5, 5), loose), loose.id)).toBe("no_table");
  });

  it("counts a chair facing one of two tables once", () => {
    const l = layout(item("mesa_quadrada", 4, 5), chair(5, 5, 90), item("mesa_quadrada", 6, 5));
    expect(countSeats(l)).toBe(1);
  });

  it("needs a free path from a counter to beside the chair or its table", () => {
    // A table and its chair walled in by plants: the waiter cannot get there.
    const seat = chair(5, 6, 180);
    const walls = [
      [4, 5], [6, 5], [5, 4], [4, 6], [6, 6], [5, 7],
    ].map(([x, y]) => item("vaso_planta", x, y));
    const l = layout(item("mesa_quadrada", 5, 5), seat, ...walls);
    expect(problemOf(l, seat.id)).toBe("no_access");

    const open = layout(item("mesa_quadrada", 5, 5), seat, ...walls.slice(1));
    expect(seating(open).chairs.get(seat.id)).toMatchObject({ seat: true, serviceCell: { x: 4, y: 5 } });
  });

  it("has no seats without a counter to serve from", () => {
    const l = { size: 10, items: [item("mesa_quadrada", 5, 5), chair(4, 5, 90)] };
    expect(countSeats(l)).toBe(0);
  });

  it("gives the starting café 4 seats", () => {
    const items = STARTING_STATE.furniture.map((f, i) => ({
      id: String(i),
      furnitureKey: f.key,
      x: f.x,
      y: f.y,
      rotation: f.rotation,
    }));
    expect(countSeats({ size: 10, items })).toBe(4);
  });
});

describe("cellsAround", () => {
  it("reaches a table closed in by its chairs from beside them", () => {
    const table = item("mesa_quadrada", 5, 5);
    const l = layout(table, chair(4, 5, 90), chair(6, 5, 270), chair(5, 4, 0), chair(5, 6, 180));
    const cells = cellsAround(l, table);
    expect(cells).toContainEqual({ x: 3, y: 5 });
    expect(cells).not.toContainEqual({ x: 5, y: 5 });
  });
});
