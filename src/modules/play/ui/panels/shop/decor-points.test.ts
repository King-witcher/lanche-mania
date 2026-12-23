import type { RoomPieces } from "@/modules/cafe/client";
import { findFurniture, findSurface } from "@/modules/catalog";
import { describe, expect, it } from "vitest";
import { decorPoints } from "./decor-points";

const furniture = (key: string) => findFurniture(key)!;
const room = (...keys: string[]): RoomPieces => ({
  items: keys.map((furnitureKey) => ({ furnitureKey })),
  floorKey: "piso_madeira",
  wallKey: "parede_creme",
  doorKey: "porta_simples",
});

describe("decorPoints", () => {
  it("shows what the piece is worth, whatever the room has", () => {
    const chair = furniture("cadeira_gala");
    expect(decorPoints(chair, room())).toEqual({ score: chair.decorScore });
    expect(decorPoints(chair, room("cadeira_gala", "cadeira_madeira"))).toEqual({ score: chair.decorScore });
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
    const vases = Array<string>(4).fill("vaso_planta");
    expect(decorPoints(vase, room(...vases.slice(1)))).toEqual({ score: vase.decorScore });
    expect(decorPoints(vase, room(...vases))).toEqual({ score: vase.decorScore, note: "Você já tem 4: só 4 iguais contam." });
  });
});
