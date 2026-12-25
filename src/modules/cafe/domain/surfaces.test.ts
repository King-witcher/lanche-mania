import { describe, expect, it } from "vitest";
import { applySurfaceTo, ensureCanAcquireSurface, ensureSurfaceOwned, requireSurface, surfacePriceFor } from "./surfaces";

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

describe("colors", () => {
  const green = requireSurface("piso_xadrez_verde");

  it("are bought one by one, and none is paid for twice", () => {
    expect(() => ensureSurfaceOwned(green, ["piso_xadrez"])).toThrow(expect.objectContaining({ code: "cafe.surface_not_owned" }));
    expect(() => ensureCanAcquireSurface(green, ["piso_xadrez"], 30)).not.toThrow();
    expect(() => ensureCanAcquireSurface(green, ["piso_xadrez_verde"], 30)).toThrow(expect.objectContaining({ code: "cafe.surface_owned" }));
  });

  it("cost a fifth once the player has the surface in any other color", () => {
    const amount = (ownedKeys: string[], key = green.key) => surfacePriceFor(requireSurface(key), ownedKeys, 30).amount;
    expect(amount([])).toBe(3_000);
    expect(amount(["piso_xadrez_miudo"])).toBe(3_000);
    expect(amount(["piso_xadrez"])).toBe(600);
    expect(amount(["piso_xadrez_azul"], "piso_xadrez")).toBe(600);
  });
});
