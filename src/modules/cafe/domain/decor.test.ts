import { describe, expect, it } from "vitest";
import { requireFurniture } from "./furniture";
import { decorScore, piecePoints } from "./decor";
import { mainLine, matchPoints } from "./matching";
import { EQUAL_DECOR_LIMIT, type RoomPieces } from "./room-pieces";
import { requireSurface } from "./surfaces";

const pieces = (key: string, count = 1) => Array.from({ length: count }, () => ({ furnitureKey: key }));
const room = (items: RoomPieces["items"], change: Partial<RoomPieces> = {}): RoomPieces => ({
  items,
  floorKey: "piso_xadrez",
  wallKey: "parede_creme",
  doorKey: "porta_simples",
  ...change,
});
const points = (key: string) => requireFurniture(key).decorScore;

describe("decorScore", () => {
  it("counts chairs by their average, however many there are", () => {
    const chair = points("cadeira_gala");
    expect(piecePoints(room(pieces("cadeira_gala", 4)))).toBe(chair);
    expect(piecePoints(room(pieces("cadeira_gala", 40)))).toBe(chair);
    expect(piecePoints(room([...pieces("cadeira_gala", 10), ...pieces("cadeira_madeira", 10)]))).toBe(Math.round(chair / 2));
  });

  it("is always a whole number, with the points for matching", () => {
    const thirds = [...pieces("cadeira_estofada"), ...pieces("cadeira_madeira", 2)];
    expect(piecePoints(room(thirds))).toBe(Math.round(points("cadeira_estofada") / 3));
    const pair = room([...pieces("cadeira_estofada"), ...pieces("mesa_marmore")]);
    expect(decorScore(pair)).toBe(points("cadeira_estofada") + points("mesa_marmore") + 4);
  });

  it("adds up decor and wall pieces, but only the first equal ones", () => {
    const vase = points("vaso_planta");
    expect(decorScore(room(pieces("vaso_planta", 2)))).toBe(2 * vase);
    expect(decorScore(room(pieces("vaso_planta", 100)))).toBe(EQUAL_DECOR_LIMIT * vase);
    expect(piecePoints(room([...pieces("vaso_planta"), ...pieces("quadro_flores")]))).toBe(vase + points("quadro_flores"));
  });

  it("adds the door in use", () => {
    const door = requireSurface("porta_vermelha");
    expect(piecePoints(room([], { doorKey: door.key }))).toBe(door.kind === "door" && door.decorScore);
  });
});

describe("matchPoints", () => {
  const chairs = (classic: number, retro = 0, industrial = 0) =>
    [...pieces("cadeira_estofada", classic), ...pieces("cadeira_retro", retro), ...pieces("cadeira_industrial", industrial)];
  const classic = { floorKey: "piso_assoalho", wallKey: "parede_lambri", doorKey: "porta_vermelha" };
  const set = [...pieces("mesa_marmore"), ...pieces("balcao_marmore")];

  it("is the square of how many kinds are of one line, floor, wall and door included", () => {
    expect(matchPoints(room(chairs(4)))).toBe(1);
    expect(matchPoints(room([...chairs(4), ...set]))).toBe(9);
    expect(matchPoints(room([...chairs(4), ...set], classic))).toBe(36);
  });

  it("grows with every few chairs swapped, and more in a room that already matches", () => {
    const swapped = [0, 7, 14, 21, 28].map((count) =>
      matchPoints(room([...set, ...chairs(count), ...pieces("cadeira_madeira", 28 - count)], classic)),
    );
    expect(swapped).toEqual([25, 28, 30, 33, 36]);
  });

  it("is worth half in a room split between two lines", () => {
    const halves = room([
      ...pieces("cadeira_estofada", 2), ...pieces("cadeira_industrial", 2),
      ...pieces("mesa_marmore", 2), ...pieces("mesa_industrial", 2),
      ...pieces("balcao_marmore", 2), ...pieces("balcao_industrial", 2),
      ...pieces("fogao_simples"),
    ]);
    // Three whole kinds would be 9.
    expect(matchPoints(halves)).toBe(Math.round(9 / 2));
  });

  it("fills the decor with 4 pieces of the line; loose ones neither help nor get in the way", () => {
    const lamps = (count: number) => pieces("luminaria_piso", count);
    const homely = [...lamps(4), ...pieces("quadro_flores", 4)];
    expect(matchPoints(room(lamps(1)))).toBe(0);
    expect(matchPoints(room(homely))).toBe(4);
    expect(matchPoints(room([...homely, ...lamps(20), ...pieces("vaso_planta", 4)]))).toBe(4);
    expect(matchPoints(room(pieces("vaso_planta", 4)))).toBe(0);
  });

  it("never loses points with one more decor piece, whatever its line", () => {
    const classicDecor = [...pieces("relogio_pendulo", 2), ...pieces("cafeteira_cobre", 2)];
    const start = [...set, ...chairs(4), ...classicDecor, ...pieces("quadro_paisagem", 4)];
    const full = matchPoints(room(start, classic));
    expect(matchPoints(room([...start, ...pieces("luminaria_piso")], classic))).toBe(full);
    let items = pieces("luminaria_piso", 3);
    for (const key of ["jukebox", "relogio_retro", "relogio_pendulo", "refletor_tripe", "jukebox", "quadro_flores", "relogio_pendulo", "xicara_ouro"]) {
      const before = decorScore(room(items, classic));
      items = [...items, ...pieces(key)];
      expect(decorScore(room(items, classic))).toBeGreaterThanOrEqual(before + points(key));
    }
  });

  it("gives the decor places to the lines that make the most points", () => {
    const split = [...pieces("jukebox", 4), ...pieces("relogio_pendulo", 4)];
    // The classic floor, wall and door take the 4 places: 4 kinds, and nothing for the retro.
    expect(matchPoints(room(split, classic))).toBe(16);
  });

  it("gives nothing for the plain pieces everybody starts with", () => {
    const start = [...pieces("fogao_simples"), ...pieces("balcao_madeira"), ...pieces("mesa_quadrada"), ...pieces("cadeira_madeira")];
    expect(matchPoints(room(start))).toBe(0);
  });
});

describe("mainLine", () => {
  it("is the line that fills the most of the room, or none at the start", () => {
    expect(mainLine(room([...pieces("cadeira_madeira", 4), ...pieces("vaso_planta")], { floorKey: "piso_xadrez" }))).toBeNull();
    expect(mainLine(room([...pieces("cadeira_retro", 4), ...pieces("mesa_marmore")], { floorKey: "piso_assoalho" }))).toBe("classica");
  });
});
