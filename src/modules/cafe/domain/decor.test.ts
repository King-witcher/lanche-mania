import { DECOR_AFTER_EVENT, EVENT_COLLECTIONS, FURNITURE, SURFACES } from "@/modules/catalog";
import { describe, expect, it } from "vitest";
import { decorScore as decorScoreIn } from "./decor";
import { requireFurniture } from "./furniture";
import { EQUAL_DECOR_LIMIT, type RoomPieces } from "./room-pieces";
import { requireSurface } from "./surfaces";

const pieces = (key: string, count = 1) => Array.from({ length: count }, () => ({ furnitureKey: key }));
/** Floor, wall and door worth nothing, unless the test changes them. */
const room = (items: RoomPieces["items"], change: Partial<RoomPieces> = {}): RoomPieces => ({
  items,
  floorKey: "piso_madeira",
  wallKey: "parede_creme",
  doorKey: "porta_simples",
  ...change,
});
/** Only the pieces of an event depend on the time and on the owner's level. */
const decorScore = (pieces: RoomPieces, nowMs = 0, ownerLevel = 1) => decorScoreIn(pieces, nowMs, ownerLevel);
const points = (key: string) => requireFurniture(key).decorScore;

describe("decorScore", () => {
  it("counts chairs by their average, however many there are", () => {
    const chair = points("cadeira_gala");
    expect(decorScore(room(pieces("cadeira_gala", 4)))).toBe(chair);
    expect(decorScore(room(pieces("cadeira_gala", 40)))).toBe(chair);
    expect(decorScore(room([...pieces("cadeira_gala", 10), ...pieces("cadeira_madeira", 10)]))).toBe(Math.round(chair / 2));
  });

  it("is always a whole number", () => {
    const thirds = [...pieces("cadeira_estofada"), ...pieces("cadeira_madeira", 2)];
    expect(decorScore(room(thirds))).toBe(Math.round(points("cadeira_estofada") / 3));
  });

  it("adds up decor and wall pieces, but only the first equal ones", () => {
    const vase = points("vaso_planta");
    expect(decorScore(room(pieces("vaso_planta", 2)))).toBe(2 * vase);
    expect(decorScore(room(pieces("vaso_planta", 100)))).toBe(EQUAL_DECOR_LIMIT * vase);
    expect(decorScore(room([...pieces("vaso_planta"), ...pieces("quadro_flores")]))).toBe(vase + points("quadro_flores"));
  });

  it("adds the floor, the wall and the door in use", () => {
    for (const { key, kind, decorScore: score } of SURFACES) {
      expect(decorScore(room([], { [`${kind}Key`]: key })), key).toBe(score);
    }
    const dressed = room([], { floorKey: "piso_xadrez", wallKey: "parede_listrada", doorKey: "porta_fazenda" });
    const scores = [dressed.floorKey, dressed.wallKey, dressed.doorKey].map((key) => requireSurface(key).decorScore);
    expect(decorScore(dressed)).toBe(scores.reduce((sum, score) => sum + score, 0));
  });

  it("does not care about mixing collections: half of a better chair is always better", () => {
    const plain = decorScore(room([...pieces("mesa_marmore"), ...pieces("cadeira_estofada", 28)]));
    const mixed = decorScore(room([...pieces("mesa_marmore"), ...pieces("cadeira_estofada", 14), ...pieces("cadeira_industrial", 14)]));
    expect(mixed).toBeGreaterThan(plain);
  });

  it("values a well furnished room over a plain one full of cheap decor", () => {
    const LUXURY = 5_000;
    const cheap = (level: number) =>
      FURNITURE.filter(
        ({ kind, price, unlockLevel }) =>
          (kind === "decor" || kind === "wall_decor") && price.currency === "coins" && price.amount < LUXURY && unlockLevel <= level,
      ).flatMap(({ key }) => pieces(key, EQUAL_DECOR_LIMIT));
    const one = (...keys: string[]) => keys.flatMap((key) => pieces(key));

    const classic = room(
      one("fogao_retro", "balcao_marmore", "mesa_marmore", "cadeira_estofada", "arandela_latao", "quadro_paisagem", "vaso_planta", "estante_livros"),
      { floorKey: "piso_assoalho", wallKey: "parede_lambri", doorKey: "porta_vermelha" },
    );
    const gala = room(one("fogao_gala", "balcao_gala", "mesa_gala", "cadeira_gala", "xicara_ouro", "espelho_gala", "relogio_sol"), {
      floorKey: "piso_marmore",
      wallKey: "parede_azulejo",
      doorKey: "porta_dourada",
    });
    expect(decorScore(classic)).toBeGreaterThan(decorScore(room(cheap(14))));
    expect(decorScore(gala)).toBeGreaterThan(decorScore(room(cheap(30))));
  });

  it("adds a set once, and only with all its pieces", () => {
    const shelf = pieces("estante_livros");
    const lamp = pieces("luminaria_piso");
    const alone = decorScore(room(shelf)) + decorScore(room(lamp));
    const together = decorScore(room([...shelf, ...lamp]));
    expect(together).toBe(alone + 4);
    expect(decorScore(room([...shelf, ...lamp, ...shelf, ...lamp]))).toBe(together + alone);
  });

  it("counts the pieces of an event only while it lasts: after that, almost nothing", () => {
    const { startsAt, endsAt, surfaces } = EVENT_COLLECTIONS.find(({ key }) => key === "natal")!;
    const [door] = surfaces;
    const vase = points("vaso_planta");
    const dressed = room([...pieces("arvore_natal"), ...pieces("vaso_planta")], { doorKey: door.key });
    expect(decorScore(dressed, Date.parse(startsAt))).toBe(points("arvore_natal") + door.decorScore + vase);
    expect(decorScore(dressed, Date.parse(endsAt))).toBe(DECOR_AFTER_EVENT + 2 + vase);
    expect(decorScore(room(pieces("treno_papai_noel")), Date.parse(endsAt))).toBe(3);
  });

  it("follows the owner's level with the pieces of an event while it lasts, and with nothing else", () => {
    const { startsAt, endsAt } = EVENT_COLLECTIONS.find(({ key }) => key === "natal")!;
    const tree = room(pieces("arvore_natal"));
    const vase = room(pieces("vaso_planta"));
    expect(decorScore(tree, Date.parse(startsAt), 30)).toBe(4 * points("arvore_natal"));
    expect(decorScore(tree, Date.parse(endsAt), 30)).toBe(DECOR_AFTER_EVENT);
    expect(decorScore(vase, Date.parse(startsAt), 30)).toBe(points("vaso_planta"));
  });

  it("counts every copy of a piece that stacks, but only while its event lasts", () => {
    const { startsAt, endsAt } = EVENT_COLLECTIONS.find(({ key }) => key === "natal")!;
    const lights = room(pieces("pisca_pisca", 15));
    expect(decorScore(lights, Date.parse(startsAt))).toBe(15 * points("pisca_pisca"));
    expect(decorScore(lights, Date.parse(endsAt))).toBe(EQUAL_DECOR_LIMIT * DECOR_AFTER_EVENT);
  });
});
