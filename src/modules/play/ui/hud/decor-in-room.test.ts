import { expect, it } from "vitest";
import type { PlacedItemView, RoomDecor } from "@/modules/cafe/client";
import { EVENT_COLLECTIONS, findFurniture } from "@/modules/catalog";
import { decorInRoom } from "./decor-in-room";

/** In a room where 6 pieces of each group count, and `equal` of them are this one. */
const at = (key: string, pieces = 6, nowMs = 0, equal = 1) => {
  const items = Array.from({ length: equal }, () => ({ furnitureKey: key }) as PlacedItemView);
  const count = { pieces, limit: 6, plain: 0 };
  const decor = { groups: { decor: count, chair: count, table: count } } as RoomDecor;
  return decorInRoom(findFurniture(key)!, { decor, items }, nowMs);
};

it("says what each piece adds, and leaves out the plain ones, but not the vase every café starts with", () => {
  expect(at("mesa_quadrada")).toEqual({ points: 0, note: expect.stringMatching(/não conta/) });
  expect(at("mesa_redonda")).toEqual({ points: 10 });
  expect(at("cadeira_gala")).toEqual({ points: 3 });
  expect(at("vaso_planta")).toEqual({ points: 20 });
});

it("tells when there are more pieces than count, but for the ones of an event that is on", () => {
  expect(at("vaso_planta", 9)).toEqual({ points: 0, note: "Na decoração contam 6 enfeites, e você tem 9." });
  expect(at("cadeira_gala", 9)).toEqual({ points: 0, note: "Na decoração contam 6 cadeiras, e você tem 9." });
  const christmas = Date.parse(EVENT_COLLECTIONS.find(({ key }) => key === "natal")!.startsAt);
  expect(at("arvore_natal", 9, christmas)).toEqual({ points: expect.any(Number), note: "Até 6 de janeiro." });
  expect(at("arvore_natal", 9, christmas, 3)).toEqual({ points: 0, note: "Até 6 de janeiro, uma destas conta além do limite da sala." });
  expect(at("arvore_natal", 9).note).toMatch(/você tem 9/);
});
