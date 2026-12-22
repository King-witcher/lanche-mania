import { describe, expect, it } from "vitest";
import { canPlace, footprint } from "./grid";
import type { Layout } from "./types";

// estante_livros is 2x1 at rotation 0; the rest of the catalog used here is 1x1.
const layout: Layout = {
  size: 10,
  items: [{ id: "table", furnitureKey: "mesa_quadrada", x: 3, y: 3, rotation: 0 }],
};

describe("footprint", () => {
  it("swaps width and depth on quarter turns only", () => {
    const shelf = { size: { width: 2, depth: 1 } };
    expect(footprint(shelf, 0)).toEqual({ width: 2, depth: 1 });
    expect(footprint(shelf, 90)).toEqual({ width: 1, depth: 2 });
    expect(footprint(shelf, 180)).toEqual({ width: 2, depth: 1 });
    expect(footprint(shelf, 270)).toEqual({ width: 1, depth: 2 });
  });
});

describe("canPlace", () => {
  it("accepts a free tile inside the grid", () => {
    expect(canPlace(layout, { furnitureKey: "vaso_planta", x: 0, y: 0, rotation: 0 })).toEqual({ ok: true });
  });

  it("rejects tiles outside the grid", () => {
    const outside = [
      { x: -1, y: 0 },
      { x: 10, y: 0 },
      { x: 0, y: 10 },
    ];
    for (const { x, y } of outside) {
      expect(canPlace(layout, { furnitureKey: "vaso_planta", x, y, rotation: 0 })).toEqual({
        ok: false,
        code: "cafe.out_of_bounds",
      });
    }
  });

  it("checks the rotated footprint against the border", () => {
    const atRightEdge = { furnitureKey: "estante_livros", x: 9, y: 0 };
    expect(canPlace(layout, { ...atRightEdge, rotation: 0 })).toMatchObject({ code: "cafe.out_of_bounds" });
    expect(canPlace(layout, { ...atRightEdge, rotation: 90 })).toEqual({ ok: true });

    const atBottomEdge = { furnitureKey: "estante_livros", x: 0, y: 9 };
    expect(canPlace(layout, { ...atBottomEdge, rotation: 0 })).toEqual({ ok: true });
    expect(canPlace(layout, { ...atBottomEdge, rotation: 270 })).toMatchObject({ code: "cafe.out_of_bounds" });
  });

  it("rejects overlap, including the extra tile of a rotated item", () => {
    expect(canPlace(layout, { furnitureKey: "vaso_planta", x: 3, y: 3, rotation: 0 })).toMatchObject({
      code: "cafe.overlap",
    });
    expect(canPlace(layout, { furnitureKey: "estante_livros", x: 2, y: 3, rotation: 0 })).toMatchObject({
      code: "cafe.overlap",
    });
    expect(canPlace(layout, { furnitureKey: "estante_livros", x: 3, y: 2, rotation: 90 })).toMatchObject({
      code: "cafe.overlap",
    });
    expect(canPlace(layout, { furnitureKey: "estante_livros", x: 2, y: 2, rotation: 0 })).toEqual({ ok: true });
  });

  it("ignores the item being moved", () => {
    const sameSpot = { furnitureKey: "mesa_quadrada", x: 3, y: 3, rotation: 0 } as const;
    expect(canPlace(layout, sameSpot, "table")).toEqual({ ok: true });
  });

  it("reports unknown furniture", () => {
    expect(canPlace(layout, { furnitureKey: "nope", x: 0, y: 0, rotation: 0 })).toEqual({
      ok: false,
      code: "cafe.unknown_furniture",
    });
  });
});
