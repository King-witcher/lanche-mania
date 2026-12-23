import { describe, expect, it } from "vitest";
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
});
