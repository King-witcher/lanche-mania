import { ALL_FURNITURE, eventCollectionOf, findFurniture, KEEPSAKES, resaleOf, TROPHIES } from "@/modules/catalog";
import { describe, expect, it } from "vitest";
import { ensureForSale, ensureMayLeaveForGood, requireStoveUpgrade, requireSwap } from "./furniture";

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

describe("requireSwap", () => {
  const swap = (fromKey: string, toKey: string, level = 99) => requireSwap(piece(fromKey), { fromKey, toKey }, level);
  const sellAndBuy = (fromKey: string, toKey: string) => piece(toKey).price.amount - resaleOf(piece(fromKey)).amount;

  it("troca mesa, cadeira e balcão por qualquer outro modelo ou cor, pelo preço de vender um e comprar o outro", () => {
    for (const kind of ["table", "chair", "counter"]) {
      const keys = ALL_FURNITURE.filter((f) => f.kind === kind && !eventCollectionOf(f.key)).map(({ key }) => key);
      for (const from of keys) {
        for (const to of keys.filter((key) => key !== from)) {
          expect(swap(from, to), `${from} → ${to}`).toEqual({ to: piece(to), price: { currency: "coins", amount: sellAndBuy(from, to) } });
        }
      }
    }
  });

  it("mantém o nível do fogão, e só cobra o modelo", () => {
    const { to, price } = swap("fogao_industrial_3", "fogao_gala_3");
    expect(to.stove).toEqual({ level: 3, modelKey: "fogao_gala" });
    expect(price.amount).toBe(sellAndBuy("fogao_industrial", "fogao_gala"));
    // The plain one has no level: it starts at the first.
    expect(swap("fogao_simples", "fogao_industrial").to.stove?.level).toBe(1);

    const otherLevels = [
      ["fogao_industrial_3", "fogao_gala"],
      ["fogao_industrial", "fogao_gala_2"],
      ["fogao_industrial", "fogao_simples"],
    ];
    for (const [fromKey, toKey] of otherLevels) expect(() => swap(fromKey, toKey), toKey).toThrow("cafe.not_for_sale");
  });

  it("recusa o que o nível do jogador ainda não libera", () => {
    for (const [fromKey, toKey] of [
      ["cadeira_madeira", "cadeira_gala"],
      ["fogao_industrial_3", "fogao_gala_3"],
    ]) {
      const { unlockLevel } = piece(toKey);
      expect(() => swap(fromKey, toKey, unlockLevel - 1)).toThrow("cafe.locked_by_level");
      expect(swap(fromKey, toKey, unlockLevel).to.key).toBe(toKey);
    }
  });

  it("recusa a mesma peça, uma de outro tipo e enfeites", () => {
    expect(() => swap("balcao_madeira", "balcao_madeira")).toThrow("cafe.not_for_sale");
    expect(() => swap("balcao_madeira", "fogao_industrial")).toThrow("cafe.not_for_sale");
    expect(() => swap("vaso_planta", "luminaria_piso")).toThrow("cafe.not_swappable");
  });

  it("não cobra de novo quando a peça já não é a que o jogador viu", () => {
    const request = { fromKey: "balcao_madeira", toKey: "balcao_retro" };
    expect(() => requireSwap(piece("balcao_retro"), request, 30)).toThrow("cafe.not_swappable");
    expect(() => requireSwap(piece("balcao_marmore"), request, 30)).toThrow("cafe.not_swappable");
  });
});

describe("colors", () => {
  it("are all for sale, unlike an improved stove", () => {
    expect(() => ensureForSale(piece("cadeira_estofada_azul"))).not.toThrow();
  });
});

describe("keepsakes", () => {
  it("are never bought, only given", () => {
    for (const { key } of KEEPSAKES) expect(() => ensureForSale(piece(key)), key).toThrow(code("cafe.not_for_sale"));
  });
});

describe("trophies", () => {
  it("are never bought, and never leave for good", () => {
    for (const { key } of TROPHIES) {
      expect(() => ensureForSale(piece(key)), key).toThrow(code("cafe.not_for_sale"));
      expect(() => ensureMayLeaveForGood(key), key).toThrow(code("cafe.stays_forever"));
    }
    expect(() => ensureMayLeaveForGood(KEEPSAKES[0].key)).not.toThrow();
  });
});
