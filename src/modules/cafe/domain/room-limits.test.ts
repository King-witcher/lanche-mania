import { describe, expect, it } from "vitest";
import { ensureRoomForOneMore, isRoomFullOf, replacedBy, roomLimitOf } from "./room-limits";
import type { PlacedItem } from "./types";

const pieces = (furnitureKey: string, count: number) => Array.from({ length: count }, () => ({ furnitureKey }));
const placed = (furnitureKey: string, x: number): PlacedItem => ({ id: `${furnitureKey}-${x}`, furnitureKey, x, y: 0, rotation: 0 });

describe("room limits", () => {
  it("takes chairs of any model up to the limit, and half as many tables", () => {
    const chairs = [...pieces("cadeira_madeira", 7), ...pieces("cadeira_gala", 6)];
    expect(isRoomFullOf(chairs, "chair", 14)).toBe(false);
    expect(isRoomFullOf([...chairs, ...pieces("cadeira_retro", 1)], "chair", 14)).toBe(true);
    expect(roomLimitOf("table", 21)).toBe(10);
  });

  it("refuses one more in a full room, and says of what", () => {
    expect(() => ensureRoomForOneMore(pieces("mesa_gala", 7), "mesa_quadrada", 14)).toThrow("cafe.too_many_tables");
    expect(() => ensureRoomForOneMore(pieces("mesa_gala", 7), "cadeira_gala", 14)).not.toThrow();
  });

  it("lets a room be filled with plants", () => {
    expect(isRoomFullOf(pieces("vaso_planta", 200), "decor", 14)).toBe(false);
  });
});

describe("replacedBy", () => {
  const room = { items: [placed("cadeira_madeira", 1), placed("mesa_quadrada", 2), placed("balcao_madeira", 3)] };
  const drop = (furnitureKey: string, x: number) => replacedBy(room, { furnitureKey, x, y: 0 })?.id;

  it("takes the place of another model of the same kind", () => {
    expect(drop("cadeira_gala", 1)).toBe("cadeira_madeira-1");
    expect(drop("mesa_gala", 2)).toBe("mesa_quadrada-2");
  });

  it("does not replace an equal piece, another kind or something that may hold food", () => {
    expect(drop("cadeira_madeira", 1)).toBeUndefined();
    expect(drop("cadeira_gala", 2)).toBeUndefined();
    expect(drop("balcao_gala", 3)).toBeUndefined();
  });
});
