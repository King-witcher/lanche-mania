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
  it("shows the points a piece adds, whatever the room already has", () => {
    const vase = furniture("vaso_planta");
    const points = `+${vase.decorScore} pontos`;
    expect(decorPoints(vase, room())).toBe(points);
    expect(decorPoints(vase, room("fonte_pedra", "aquario"))).toBe(points);
  });

  it("warns when one more equal piece no longer counts", () => {
    const vases = Array<string>(4).fill("vaso_planta");
    expect(decorPoints(furniture("vaso_planta"), room(...vases))).toBe("Você já tem 4: só 4 iguais contam");
  });

  it("shows the score of a chair, the same whatever the room has", () => {
    const { decorScore } = furniture("cadeira_gala");
    expect(decorPoints(furniture("cadeira_gala"), room())).toBe(`Decoração ${decorScore}`);
    expect(decorPoints(furniture("cadeira_gala"), room("cadeira_gala", "cadeira_madeira"))).toBe(`Decoração ${decorScore}`);
    expect(decorPoints(furniture("cadeira_madeira"), room("cadeira_gala"))).toBe("Decoração 0");
  });

  it("shows what a floor, a wall or a door changes, compared to the one in use", () => {
    const checkered = { ...room("cadeira_estofada", "mesa_marmore"), floorKey: "piso_xadrez" };
    expect(decorPoints(findSurface("piso_assoalho")!, checkered)).toBe("+5 pontos");
    expect(decorPoints(findSurface("piso_madeira")!, checkered)).toBe("−3 pontos");
    expect(decorPoints(findSurface("piso_xadrez")!, checkered)).toBeNull();
    expect(decorPoints(findSurface("parede_lambri")!, checkered)).toBe("+8 pontos");
    expect(decorPoints(findSurface("porta_vermelha")!, checkered)).toBe("+10 pontos");
  });
});
