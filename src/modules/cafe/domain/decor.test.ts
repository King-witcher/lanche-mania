import { DECOR_SETS, EVENT_COLLECTIONS, FURNITURE, isStartingPiece, STARTING_STATE, SURFACES, TROPHIES } from "@/modules/catalog";
import { describe, expect, it } from "vitest";
import { decorLimits, roomDecor } from "./decor";
import { DECOR_GROUPS, DECOR_POINTS, EVENT_POINTS, TROPHY_POINTS } from "./decor-worth";
import type { RoomPieces } from "./room-pieces";

const { floorKey, wallKey, doorKey } = STARTING_STATE;
const pieces = (key: string, count = 1) => Array.from({ length: count }, () => ({ furnitureKey: key }));
/** With the floor, the wall and the door of the start and no event going on, unless the test changes them. */
const decorOf = (items: RoomPieces["items"], change: Partial<RoomPieces> = {}, nowMs = 0) =>
  roomDecor({ size: 10, items, floorKey, wallKey, doorKey, ...change }, nowMs);

describe("roomDecor", () => {
  it("não conta as peças simples do começo, em nenhuma cor", () => {
    const start = STARTING_STATE.furniture.flatMap(({ key }) => pieces(key));
    const { groups, points } = decorOf([...start, ...pieces("mesa_quadrada_branco"), ...pieces("cadeira_madeira_azul", 4)]);
    expect(DECOR_GROUPS.filter((group) => groups[group].pieces > 0)).toEqual(["decor"]);
    // Only the plant that every café comes with.
    expect(points).toBe(DECOR_POINTS.decor);
  });

  it("vale o mesmo com a sala mobiliada com as peças mais baratas ou com as mais caras", () => {
    const limits = decorLimits(10);
    const furnished = (nth: 0 | -1) => {
      const pick = (kind: string) =>
        [...FURNITURE, ...SURFACES]
          .filter((piece) => piece.kind === kind && piece.price.currency === "coins" && !isStartingPiece(piece.key))
          .toSorted((a, b) => a.price.amount - b.price.amount)
          .at(nth)!.key;
      const items = (["chair", "table", "counter", "stove", "decor"] as const).flatMap((kind) => pieces(pick(kind), limits[kind]));
      return decorOf(items, { floorKey: pick("floor"), wallKey: pick("wall"), doorKey: pick("door") });
    };
    const [cheapest, dearest] = [furnished(0), furnished(-1)];
    expect(cheapest.points).toBe(DECOR_GROUPS.reduce((sum, group) => sum + limits[group] * DECOR_POINTS[group], 0));
    expect(dearest).toEqual(cheapest);
  });

  it("conta cada cadeira sozinha, trocada ou a mais, com simples ao lado ou não", () => {
    const chairs = (nice: number, plain: number) => decorOf([...pieces("cadeira_gala", nice), ...pieces("cadeira_madeira", plain)]).points;
    expect([chairs(0, 6), chairs(1, 5), chairs(2, 4), chairs(6, 0)]).toEqual([0, 1, 2, 6].map((nice) => nice * DECOR_POINTS.chair));
    expect(chairs(7, 0)).toBe(chairs(6, 0) + DECOR_POINTS.chair);
  });

  it("conta cada peça, igual ou não, até o que a sala comporta, que cresce com ela", () => {
    expect(decorOf(pieces("vaso_planta", 2))).toEqual(decorOf([...pieces("vaso_planta"), ...pieces("quadro_flores")]));
    const [small, big] = [10, 20].map(decorLimits);
    for (const [key, group] of [["vaso_planta", "decor"], ["cadeira_moderna", "chair"], ["mesa_redonda", "table"]] as const) {
      const crowded = decorOf(pieces(key, small[group] + 5));
      expect(crowded.groups[group]).toEqual({ pieces: small[group] + 5, limit: small[group], plain: 0 });
      expect(crowded.points).toBe(small[group] * DECOR_POINTS[group]);
    }
    expect(big.decor).toBeGreaterThan(small.decor);
    expect(big.chair).toBeGreaterThan(small.chair);
  });

  it("conta um conjunto completo como mais um enfeite, uma vez só", () => {
    const [{ pieces: keys }] = DECOR_SETS;
    const set = keys.flatMap((key) => pieces(key));
    const decorIn = (items: RoomPieces["items"]) => decorOf(items).groups.decor.pieces;
    expect(decorIn(set.slice(1))).toBe(keys.length - 1);
    expect(decorIn(set)).toBe(keys.length + 1);
    expect(decorIn([...set, ...set])).toBe(2 * keys.length + 1);
  });

  it("soma cada troféu além do limite, sempre e uma vez por modelo", () => {
    const full = pieces("vaso_planta", decorLimits(10).decor);
    const [{ key }] = TROPHIES;
    expect(decorOf([...full, ...pieces(key, 2)]).points).toBe(decorOf(full).points + TROPHY_POINTS);
  });

  it("soma as peças de evento além do limite, uma vez por modelo e só enquanto ele dura", () => {
    const { startsAt, endsAt, surfaces } = EVENT_COLLECTIONS.find(({ key }) => key === "natal")!;
    const limit = decorLimits(10).decor;
    const items = [...pieces("vaso_planta", limit), ...pieces("arvore_natal", 3), ...pieces("guirlanda_natal")];
    const at = (date: string, ms = 0) => decorOf(items, { doorKey: surfaces[0].key }, Date.parse(date) + ms);

    // The door is not the plain one, whatever the day.
    const usual = DECOR_POINTS.door + limit * DECOR_POINTS.decor;
    // One tree, the wreath and the door; the other two trees are like any other decor.
    expect(at(startsAt)).toMatchObject({ groups: { decor: { pieces: limit + 2 } }, points: usual + 3 * EVENT_POINTS });
    for (const outside of [at(startsAt, -1), at(endsAt)])
      expect(outside).toMatchObject({ groups: { decor: { pieces: limit + 4 } }, points: usual });
  });
});
