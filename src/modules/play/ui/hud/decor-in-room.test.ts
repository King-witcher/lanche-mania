import { expect, it } from "vitest";
import type { PlacedItemView, RoomDecor } from "@/modules/cafe/client";
import { EVENT_COLLECTIONS, findFurniture } from "@/modules/catalog";
import { canLookBetter, decorInRoomText } from "./decor-in-room";

/** In a room where 6 pieces of each group count, and `equal` of them are this one. */
const at = (key: string, pieces = 6, nowMs = 0, equal = 1) => {
  const items = Array.from({ length: equal }, () => ({ furnitureKey: key }) as PlacedItemView);
  const count = { pieces, limit: 6, plain: 0 };
  const decor = { groups: { decor: count, chair: count, table: count } } as RoomDecor;
  return decorInRoomText(findFurniture(key)!, { decor, items }, nowMs);
};

it("says what each piece adds, and leaves out the plain ones, but not the vase every café starts with", () => {
  expect(at("mesa_quadrada")).toMatch(/não conta/);
  expect(at("mesa_redonda")).toBe("Soma 10 de decoração.");
  expect(at("cadeira_gala")).toBe("Soma 3 de decoração.");
  expect(at("vaso_planta")).toBe("Soma 20 de decoração.");
});

it("tells when there are more pieces than count, but for the ones of an event that is on", () => {
  expect(at("vaso_planta", 9)).toBe("Na decoração desta sala contam 6 enfeites, e você tem 9.");
  expect(at("cadeira_gala", 9)).toBe("Na decoração desta sala contam 6 cadeiras, e você tem 9.");
  const christmas = Date.parse(EVENT_COLLECTIONS.find(({ key }) => key === "natal")!.startsAt);
  expect(at("arvore_natal", 9, christmas)).toBe("Até 6 de janeiro, conta além do limite da sala.");
  expect(at("arvore_natal", 9, christmas, 3)).toBe("Até 6 de janeiro, uma destas conta além do limite da sala.");
  expect(at("arvore_natal", 9)).toMatch(/você tem 9/);
});

it("does not take another color of the plain chair for a better one", () => {
  const chair = findFurniture("cadeira_madeira")!;
  expect(canLookBetter(chair, 1)).toBe(false);
  expect(canLookBetter(chair, 30)).toBe(true);
  expect(canLookBetter(findFurniture("cadeira_estofada")!, 30)).toBe(false);
});
