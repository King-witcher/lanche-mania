import { AVERAGED_KINDS, type RoomPieces } from "@/modules/cafe/client";
import { EVENT_COLLECTIONS, findFurniture, findSurface, FURNITURE } from "@/modules/catalog";
import { describe, expect, it } from "vitest";
import { decorPoints as decorPointsAt, decorText } from "./decor-points";

const furniture = (key: string) => findFurniture(key)!;
const room = (...keys: string[]): RoomPieces => ({
  items: keys.map((furnitureKey) => ({ furnitureKey })),
  floorKey: "piso_madeira",
  wallKey: "parede_creme",
  doorKey: "porta_simples",
});

/** Only the pieces of an event depend on the time and on the owner's level. */
const decorPoints = (piece: Parameters<typeof decorPointsAt>[0], pieces: RoomPieces, nowMs = 0, ownerLevel = 1) =>
  decorPointsAt(piece, pieces, nowMs, ownerLevel);

describe("decorPoints", () => {
  it("shows what the piece is worth, whatever the room has", () => {
    const chair = furniture("cadeira_gala");
    expect(decorPoints(chair, room()).score).toBe(chair.decorScore);
    expect(decorPoints(chair, room("cadeira_gala", "cadeira_madeira"))).toEqual(decorPoints(chair, room()));
  });

  it("says so when the score is an average, and only then", () => {
    for (const piece of FURNITURE) {
      expect(decorPoints(piece, room()).average !== undefined, piece.key).toBe(AVERAGED_KINDS.includes(piece.kind));
    }
    const chair = furniture("cadeira_gala");
    expect(decorText(decorPoints(chair, room()))).toBe(`Decoração: ${chair.decorScore}. Conta a média de todas as cadeiras.`);
  });

  it("does not compare a floor, a wall or a door to the one in use", () => {
    const inUse = { ...room(), floorKey: "piso_xadrez" };
    for (const key of ["piso_madeira", "piso_xadrez", "piso_assoalho", "porta_vermelha"]) {
      const surface = findSurface(key)!;
      expect(decorPoints(surface, inUse)).toEqual({ score: surface.decorScore });
    }
  });

  it("warns when one more equal piece no longer counts", () => {
    const vase = furniture("vaso_planta");
    const vases = Array<string>(2).fill("vaso_planta");
    expect(decorPoints(vase, room(...vases.slice(1)))).toEqual({ score: vase.decorScore });
    expect(decorPoints(vase, room(...vases))).toEqual({ score: vase.decorScore, note: "Você já tem 2: só 2 iguais contam." });
  });

  it("says until when the piece of an event is worth its score, and what is left after it", () => {
    const { startsAt, endsAt } = EVENT_COLLECTIONS.find(({ key }) => key === "natal")!;
    const tree = furniture("arvore_natal");
    expect(decorText(decorPoints(tree, room(), Date.parse(startsAt)))).toBe("Decoração: 10 até 6 de janeiro, depois 1.");
    expect(decorText(decorPoints(tree, room(), Date.parse(startsAt), 30))).toBe("Decoração: 40 até 6 de janeiro, depois 1.");
    expect(decorText(decorPoints(tree, room(), Date.parse(endsAt)))).toBe("Decoração: 1.");
  });

  it("tells that every copy of the lights counts, however many the room has", () => {
    const now = Date.parse(EVENT_COLLECTIONS.find(({ key }) => key === "natal")!.startsAt);
    const lights = decorPoints(furniture("pisca_pisca"), room(...Array<string>(9).fill("pisca_pisca")), now);
    expect(decorText(lights)).toBe("Decoração: 2 até 6 de janeiro, depois 1. Pode repetir: todos contam.");
  });
});
