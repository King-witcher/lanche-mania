import type { RoomPieces } from "@/modules/cafe/client";
import { findFurniture, findSurface } from "@/modules/catalog";
import { describe, expect, it } from "vitest";
import { decorPoints, matchesRoom } from "./decor-points";

const furniture = (key: string) => findFurniture(key)!;
const room = (...keys: string[]): RoomPieces => ({
  items: keys.map((furnitureKey) => ({ furnitureKey })),
  floorKey: "piso_xadrez",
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

  it("shows only what the piece is worth by itself, not what it adds by matching", () => {
    const classic = { ...room("cadeira_estofada", "mesa_marmore"), floorKey: "piso_assoalho" };
    const door = findSurface("porta_vermelha")!;
    expect(decorPoints(findSurface("parede_lambri")!, classic)).toBeNull();
    expect(decorPoints(door, classic)).toBe(`+${door.kind === "door" && door.decorScore} pontos`);
  });
});

describe("matchesRoom", () => {
  it("marks the pieces of the line the room has the most of", () => {
    const retro = room("cadeira_retro", "mesa_retro", "balcao_marmore");
    expect(matchesRoom(furniture("jukebox"), retro)).toBe(true);
    expect(matchesRoom(findSurface("parede_lambri")!, retro)).toBe(false);
    expect(matchesRoom(furniture("jukebox"), room("jukebox", "jukebox", "jukebox", "jukebox"))).toBe(false);
    expect(matchesRoom(furniture("vaso_planta"), retro)).toBe(false);
    expect(matchesRoom(furniture("luminaria_piso"), room("cadeira_madeira"))).toBe(false);
  });
});
