import { EXPANSIONS, type Rotation } from "@/modules/catalog";
import { describe, expect, it } from "vitest";
import { canPlace } from "./grid";
import { countSeats, seating } from "./seats";
import type { Layout, PlacedItem } from "./types";
import { doorCell, onOtherWall } from "./wall";

// quadro_flores takes 1 tile of wall, quadro_paisagem 2. On a 10x10 grid the door is at (0, 8).
const piece = (furnitureKey: string, x: number, y: number, rotation: Rotation = 0, id = furnitureKey): PlacedItem => ({
  id,
  furnitureKey,
  x,
  y,
  rotation,
});
const layout = (...items: PlacedItem[]): Layout => ({ size: 10, items });

describe("wall pieces", () => {
  it("hang on the right wall at rotation 0 and on the left one at 90, nowhere else", () => {
    expect(canPlace(layout(), piece("quadro_flores", 4, 0, 0))).toEqual({ ok: true });
    expect(canPlace(layout(), piece("quadro_flores", 0, 4, 90))).toEqual({ ok: true });
    for (const lost of [piece("quadro_flores", 4, 4, 0), piece("quadro_flores", 0, 4, 0), piece("quadro_flores", 4, 0, 90), piece("quadro_flores", 4, 0, 180)]) {
      expect(canPlace(layout(), lost)).toEqual({ ok: false, code: "cafe.not_on_wall" });
    }
  });

  it("share their tile with furniture on the floor, but not with each other", () => {
    const busy = layout(piece("fogao_simples", 4, 0), piece("quadro_paisagem", 6, 0));
    expect(canPlace(busy, piece("quadro_flores", 4, 0))).toEqual({ ok: true });
    expect(canPlace(busy, piece("quadro_flores", 7, 0))).toEqual({ ok: false, code: "cafe.overlap" });
    expect(canPlace(busy, piece("vaso_planta", 7, 0))).toEqual({ ok: true });
  });

  it("can meet at the corner, one on each wall", () => {
    expect(canPlace(layout(piece("quadro_flores", 0, 0, 0)), piece("quadro_paisagem", 0, 0, 90))).toEqual({ ok: true });
  });

  it("leave the door free", () => {
    expect(canPlace(layout(), piece("quadro_paisagem", 0, 7, 90))).toEqual({ ok: false, code: "cafe.on_door" });
    expect(canPlace(layout(), piece("quadro_flores", 0, 9, 90))).toEqual({ ok: true });
    expect(canPlace(layout(), piece("quadro_flores", 8, 0, 0))).toEqual({ ok: true });
  });

  it("do not block the way nor hide what stands under them", () => {
    const hall = [piece("balcao_madeira", 0, 0), piece("mesa_quadrada", 2, 0), piece("cadeira_madeira", 1, 0, 90)];
    const decorated = layout(...hall, piece("quadro_paisagem", 1, 0));
    expect(countSeats(decorated)).toBe(1);
    expect(seating(decorated)).toEqual(seating(layout(...hall)));
  });

  it("swap walls keeping the distance from the corner", () => {
    expect(onOtherWall({ x: 3, y: 0, rotation: 0 })).toEqual({ x: 0, y: 3, rotation: 90 });
    expect(onOtherWall({ x: 0, y: 3, rotation: 90 })).toEqual({ x: 3, y: 0, rotation: 0 });
  });
});

describe("doorCell", () => {
  it("moves to a new tile on every expansion, where nothing can be hanging", () => {
    for (let tier = 1; tier < EXPANSIONS.length; tier++) {
      expect(doorCell(EXPANSIONS[tier].size).y).toBeGreaterThanOrEqual(EXPANSIONS[tier - 1].size);
    }
  });
});
