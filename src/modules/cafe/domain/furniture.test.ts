import { findFurniture } from "@/modules/catalog";
import { describe, expect, it } from "vitest";
import { ensureForSale, ensureSamePiece, requireStoveSwap, requireStoveUpgrade } from "./furniture";

const piece = (key: string) => findFurniture(key)!;
const code = (expected: string) => expect.objectContaining({ code: expected });

describe("improving a stove", () => {
  it("goes one level at a time, once the player has the level for it", () => {
    const { to } = requireStoveUpgrade(piece("fogao_industrial"), 2, 11);
    expect(to.key).toBe("fogao_industrial_2");
    expect(() => requireStoveUpgrade(piece("fogao_industrial"), 2, 10)).toThrow(code("cafe.locked_by_level"));
    expect(() => requireStoveUpgrade(to, 3, 21)).toThrow(code("cafe.locked_by_level"));
  });

  it("never goes past the level the player agreed to, even when the request is repeated", () => {
    expect(() => requireStoveUpgrade(piece("fogao_industrial_2"), 2, 30)).toThrow(code("cafe.stove_changed"));
  });

  it("stops at the last level and leaves other furniture alone", () => {
    expect(() => requireStoveUpgrade(piece("fogao_industrial_3"), 3, 30)).toThrow(code("cafe.not_upgradable"));
    expect(() => requireStoveUpgrade(piece("fogao_simples"), 2, 30)).toThrow(code("cafe.not_upgradable"));
    expect(() => requireStoveUpgrade(piece("balcao_madeira"), 2, 30)).toThrow(code("cafe.not_upgradable"));
  });

  it("is the only way to an improved stove", () => {
    expect(() => ensureForSale(piece("fogao_gala_2"))).toThrow(code("cafe.not_for_sale"));
    expect(() => ensureForSale(piece("fogao_gala"))).not.toThrow();
  });
});

describe("swapping the plain stove", () => {
  it("takes any model on sale, once the player has the level for it", () => {
    expect(requireStoveSwap(piece("fogao_simples"), "fogao_industrial", 9).to.key).toBe("fogao_industrial");
    expect(() => requireStoveSwap(piece("fogao_simples"), "fogao_industrial", 8)).toThrow(code("cafe.locked_by_level"));
    for (const key of ["fogao_industrial_2", "fogao_simples", "balcao_marmore"]) {
      expect(() => requireStoveSwap(piece("fogao_simples"), key, 30), key).toThrow(code("cafe.not_for_sale"));
    }
  });

  it("happens once: a repeated request does not charge for the other model again", () => {
    expect(() => requireStoveSwap(piece("fogao_industrial"), "fogao_industrial", 30)).toThrow(code("cafe.not_swappable"));
  });
});

describe("colors", () => {
  it("are all for sale, unlike an improved stove", () => {
    expect(() => ensureForSale(piece("cadeira_estofada_azul"))).not.toThrow();
  });

  it("only turn a piece into itself: painting is free, a better piece is not", () => {
    expect(() => ensureSamePiece(piece("cadeira_estofada"), piece("cadeira_estofada_azul"))).not.toThrow();
    expect(() => ensureSamePiece(piece("cadeira_estofada_azul"), piece("cadeira_estofada"))).not.toThrow();
    expect(() => ensureSamePiece(piece("cadeira_madeira"), piece("cadeira_estofada_azul"))).toThrow(code("cafe.not_a_color"));
    expect(() => ensureSamePiece(piece("fogao_industrial"), piece("fogao_industrial_2"))).toThrow(code("cafe.not_a_color"));
  });
});
