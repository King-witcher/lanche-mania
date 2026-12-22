import { describe, expect, it } from "vitest";
import { decorScore } from "./decor";
import { applySurfaceTo, ensureCanAcquireSurface, requireSurface } from "./surfaces";

const applied = { floorKey: "piso_xadrez", wallKey: "parede_creme", doorKey: "porta_simples" };

describe("applySurfaceTo", () => {
  it("changes only the floor, the wall or the door, by the kind of the surface", () => {
    expect(applySurfaceTo(applied, requireSurface("porta_vermelha"))).toEqual({ ...applied, doorKey: "porta_vermelha" });
    expect(applySurfaceTo(applied, requireSurface("piso_madeira"))).toEqual({ ...applied, floorKey: "piso_madeira" });
    expect(applySurfaceTo(applied, requireSurface("parede_tijolo"))).toEqual({ ...applied, wallKey: "parede_tijolo" });
  });
});

describe("doors", () => {
  it("unlock by level", () => {
    const door = requireSurface("porta_vermelha");
    expect(() => ensureCanAcquireSurface(door, [], door.unlockLevel - 1)).toThrow(
      expect.objectContaining({ code: "cafe.locked_by_level" }),
    );
    expect(() => ensureCanAcquireSurface(door, [], door.unlockLevel)).not.toThrow();
  });

  it("add their decor score to the furniture's", () => {
    const items = [{ id: "a", furnitureKey: "vaso_planta", x: 0, y: 0, rotation: 0 as const }];
    const plain = decorScore(items, "porta_simples");
    const door = requireSurface("porta_vermelha");
    expect(door.kind === "door" && decorScore(items, door.key) - plain).toBe(door.kind === "door" && door.decorScore);
    expect(decorScore(items, "porta_vermelha")).toBeGreaterThan(plain);
  });
});
