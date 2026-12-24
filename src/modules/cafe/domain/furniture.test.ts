import { findFurniture } from "@/modules/catalog";
import { describe, expect, it } from "vitest";
import { ensureForSale, ensureSamePiece, requireStoveUpgrade, requireSwap } from "./furniture";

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

describe("swapping an appliance", () => {
  const swap = (fromKey: string, toKey: string, level = 30) => requireSwap(piece(fromKey), { fromKey, toKey }, level);

  it("turns the plain stove into any model on sale, once the player has the level for it", () => {
    expect(swap("fogao_simples", "fogao_industrial", 9).to.key).toBe("fogao_industrial");
    expect(() => swap("fogao_simples", "fogao_industrial", 8)).toThrow(code("cafe.locked_by_level"));
    for (const key of ["fogao_industrial_2", "fogao_simples", "balcao_marmore"]) {
      expect(() => swap("fogao_simples", key), key).toThrow(code("cafe.not_for_sale"));
    }
    expect(() => swap("fogao_industrial", "fogao_retro")).toThrow(code("cafe.not_swappable"));
  });

  it("turns a counter into any other one, for what selling and buying would cost", () => {
    expect(swap("balcao_madeira", "balcao_marmore").price.amount).toBe(5_500);
    expect(swap("balcao_marmore", "balcao_madeira").price.amount).toBe(-2_000);
    expect(() => swap("balcao_madeira", "balcao_marmore", 7)).toThrow(code("cafe.locked_by_level"));
    for (const key of ["balcao_madeira", "fogao_industrial"]) {
      expect(() => swap("balcao_madeira", key), key).toThrow(code("cafe.not_for_sale"));
    }
  });

  it("does not charge again when the piece is no longer the one the player saw", () => {
    const request = { fromKey: "balcao_madeira", toKey: "balcao_retro" };
    expect(() => requireSwap(piece("balcao_retro"), request, 30)).toThrow(code("cafe.not_swappable"));
    expect(() => requireSwap(piece("balcao_marmore"), request, 30)).toThrow(code("cafe.not_swappable"));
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
