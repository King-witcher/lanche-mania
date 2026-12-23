import { findFurniture } from "@/modules/catalog";
import { describe, expect, it } from "vitest";
import { ensureForSale, requireStoveUpgrade } from "./furniture";

const piece = (key: string) => findFurniture(key)!;
const code = (expected: string) => expect.objectContaining({ code: expected });

describe("improving a stove", () => {
  it("goes one level at a time, once the player has the level for it", () => {
    const { to } = requireStoveUpgrade(piece("fogao_simples"), 2, 11);
    expect(to.key).toBe("fogao_simples_2");
    expect(() => requireStoveUpgrade(piece("fogao_simples"), 2, 10)).toThrow(code("cafe.locked_by_level"));
    expect(() => requireStoveUpgrade(to, 3, 21)).toThrow(code("cafe.locked_by_level"));
  });

  it("never goes past the level the player agreed to, even when the request is repeated", () => {
    expect(() => requireStoveUpgrade(piece("fogao_simples_2"), 2, 30)).toThrow(code("cafe.stove_changed"));
  });

  it("stops at the last level and leaves other furniture alone", () => {
    expect(() => requireStoveUpgrade(piece("fogao_simples_3"), 3, 30)).toThrow(code("cafe.not_upgradable"));
    expect(() => requireStoveUpgrade(piece("balcao_madeira"), 2, 30)).toThrow(code("cafe.not_upgradable"));
  });

  it("is the only way to an improved stove", () => {
    expect(() => ensureForSale(piece("fogao_gala_2"))).toThrow(code("cafe.not_for_sale"));
    expect(() => ensureForSale(piece("fogao_gala"))).not.toThrow();
  });
});
