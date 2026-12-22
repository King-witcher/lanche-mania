import { STARTING_STATE } from "@/modules/catalog";
import { describe, expect, it } from "vitest";
import { countSeats } from "./seats";
import type { PlacedItem } from "./types";

let nextId = 0;
const item = (furnitureKey: string, x: number, y: number): PlacedItem => ({
  id: String(nextId++),
  furnitureKey,
  x,
  y,
  rotation: 0,
});

describe("countSeats", () => {
  it("counts chairs orthogonally next to a table", () => {
    const items = [
      item("mesa_quadrada", 5, 5),
      item("cadeira_madeira", 4, 5),
      item("cadeira_madeira", 6, 5),
      item("cadeira_madeira", 5, 4),
      item("cadeira_madeira", 5, 6),
    ];
    expect(countSeats(items)).toBe(4);
  });

  it("ignores diagonal and loose chairs", () => {
    const items = [item("mesa_quadrada", 5, 5), item("cadeira_madeira", 4, 4), item("cadeira_madeira", 0, 0)];
    expect(countSeats(items)).toBe(0);
  });

  it("counts a chair between two tables once", () => {
    const items = [item("mesa_quadrada", 4, 5), item("cadeira_madeira", 5, 5), item("mesa_quadrada", 6, 5)];
    expect(countSeats(items)).toBe(1);
  });

  it("gives the starting café 4 seats", () => {
    const items = STARTING_STATE.furniture.map((f, i) => ({
      id: String(i),
      furnitureKey: f.key,
      x: f.x,
      y: f.y,
      rotation: f.rotation,
    }));
    expect(countSeats(items)).toBe(4);
  });
});
