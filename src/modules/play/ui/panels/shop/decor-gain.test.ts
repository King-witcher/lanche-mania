import { describe, expect, it } from "vitest";
import { completeSets, roomDecor, type RoomPieces } from "@/modules/cafe/client";
import { ALL_FURNITURE, ALL_SURFACES, EVENT_COLLECTIONS, findFurniture, findSurface, STARTING_STATE } from "@/modules/catalog";
import { decorGain } from "./decor-gain";

const christmas = EVENT_COLLECTIONS.find(({ key }) => key === "natal")!;
const DURING = Date.parse(christmas.startsAt);
const AFTER = Date.parse(christmas.endsAt);

/** A new café: every piece is a plain one, and one of the 6 pieces of decor it has room for is there. */
const newRoom: RoomPieces = {
  size: 10,
  items: STARTING_STATE.furniture.map(({ key }) => ({ furnitureKey: key })),
  floorKey: STARTING_STATE.floorKey,
  wallKey: STARTING_STATE.wallKey,
  doorKey: STARTING_STATE.doorKey,
};
const roomWith = (...keys: string[]): RoomPieces => ({
  ...newRoom,
  items: [...newRoom.items, ...keys.map((furnitureKey) => ({ furnitureKey }))],
});
const fullRoom = roomWith(...Array<string>(5).fill("vaso_planta"));

function gainOf(key: string, room = newRoom, nowMs = AFTER) {
  const inRoom = [...room.items.map(({ furnitureKey }) => furnitureKey), room.floorKey, room.wallKey, room.doorKey].includes(key);
  return decorGain((findFurniture(key) ?? findSurface(key))!, roomDecor(room, nowMs), inRoom, nowMs);
}

describe("decorGain", () => {
  it("mostra sempre quanto a peça vale, e avisa quando a sala já tem todas as que contam", () => {
    const oneMore = { points: 20, isFull: false, text: "Decoração: 20. Enfeites que contam nesta sala: 1 de 6." };
    expect(gainOf("vaso_planta")).toEqual(oneMore);
    expect(gainOf("jukebox")).toEqual(oneMore);
    expect(gainOf("jukebox", fullRoom)).toEqual({
      points: 20,
      isFull: true,
      text: "Decoração: 20. A sala já tem os 6 enfeites que contam: daqui em diante, escolha pelo gosto.",
    });
  });

  it("vale para cada cadeira, qualquer que seja o modelo, menos as simples", () => {
    const chairs = (count: number) => roomWith(...Array<string>(count).fill("cadeira_moderna"));
    expect(gainOf("cadeira_moderna").text).toBe("Decoração: 3. Cadeiras que contam nesta sala: 0 de 21.");
    expect(gainOf("cadeira_gala", chairs(20))).toMatchObject({ points: 3, isFull: false });
    expect(gainOf("cadeira_gala", chairs(21))).toMatchObject({ points: 3, isFull: true });
    expect(gainOf("cadeira_madeira_azul")).toEqual({
      points: 0,
      isFull: true,
      text: "Peça simples do começo: não conta na decoração. Qualquer outra conta.",
    });
  });

  it("gives every floor but the plain one the same, whichever is in use", () => {
    for (const floorKey of [newRoom.floorKey, "piso_xadrez"])
      for (const key of ["piso_marmore_xadrez", "piso_xadrez"])
        expect(gainOf(key, { ...newRoom, floorKey })).toEqual({ points: 50, isFull: false, text: "Decoração: 50, em qualquer estilo." });
  });

  it("counts the first of each piece of an event beyond the limit, and only while it lasts", () => {
    expect(gainOf("arvore_natal", fullRoom, DURING)).toEqual({
      points: 20,
      isFull: false,
      text: "Decoração: 20 até 6 de janeiro, além do limite da sala. Depois, conta como as outras peças.",
    });
    const withTree = { ...fullRoom, items: [...fullRoom.items, { furnitureKey: "arvore_natal" }] };
    expect(gainOf("arvore_natal", withTree, DURING).isFull).toBe(true);
    expect(gainOf("arvore_natal", fullRoom, AFTER).isFull).toBe(true);
  });

  it("adds what the door of an event is worth to what any door is", () => {
    expect(gainOf("porta_natal", newRoom, DURING)).toEqual({
      points: 70,
      isFull: false,
      text: "Decoração: 70 até 6 de janeiro. Depois, conta como as outras peças.",
    });
    expect(gainOf("porta_natal", { ...newRoom, doorKey: "porta_natal" }, DURING).points).toBe(50);
    expect(gainOf("porta_natal", newRoom, AFTER).points).toBe(50);
  });

  it("promises exactly what the room gains with the piece, whatever it is", () => {
    // Every group past its limit, with neither a trophy nor a piece of an event.
    const crowded = roomWith(
      ...["vaso_planta", "cadeira_gala", "mesa_redonda", "balcao_marmore", "fogao_retro"].flatMap((key) => Array<string>(30).fill(key)),
    );
    // Whatever is already on the floor or on the walls gives its place: the card compares with the plain ones.
    const surfaces = ALL_SURFACES.map(({ key, kind }) => ({
      key,
      rooms: [newRoom, crowded],
      put: (room: RoomPieces) => ({ ...room, [`${kind}Key`]: key }),
    }));
    const furniture = ALL_FURNITURE.map(({ key }) => {
      const put = (room: RoomPieces) => ({ ...room, items: [...room.items, { furnitureKey: key }] });
      return { key, rooms: [newRoom, put(newRoom), crowded, put(crowded)], put };
    });

    for (const nowMs of [DURING, AFTER])
      for (const { key, rooms, put } of [...surfaces, ...furniture])
        for (const room of rooms) {
          // What a set adds has its own lines in the card.
          if (completeSets(put(room)).length > completeSets(room).length) continue;
          const { points, isFull } = gainOf(key, room, nowMs);
          const gained = roomDecor(put(room), nowMs).points - roomDecor(room, nowMs).points;
          expect([key, isFull ? 0 : points]).toEqual([key, gained]);
        }
  });
});
