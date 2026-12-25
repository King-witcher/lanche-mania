import { describe, expect, it } from "vitest";
import { findRecipe, recipeAtStove } from "@/modules/catalog";
import { NOW, snapshotWith } from "../guide/snapshot-fixture";
import { freeStoves, withChosenDishes } from "./chosen-dishes";

const COFFEE = findRecipe("cafe_coado")!;
const cooking = { recipeKey: COFFEE.key, cookingStartedAt: NOW, readyAt: NOW + 1, spoilsAt: NOW + 2 };

/** One stove per furniture key, in this order: `stove-0`, `stove-1`... */
const kitchenOf = (keys: string[], busy: number[] = []) => {
  const snapshot = snapshotWith({ stoves: keys.map((_, i) => (busy.includes(i) ? cooking : {})), coins: 1_000 });
  const pieces = keys.map((furnitureKey, i) => ({ id: `stove-${i}`, furnitureKey, kind: "stove" as const, x: i, y: 0, rotation: 0 as const }));
  return { ...snapshot, cafe: { ...snapshot.cafe, items: [...snapshot.cafe.items, ...pieces] } };
};
const PLAIN = "fogao_simples";
const BETTER = "fogao_retro_2";
const BEST = "fogao_retro_3";

describe("para onde vai o próximo prato", () => {
  it("vai para o melhor fogão livre", () => {
    const free = freeStoves(kitchenOf([PLAIN, BETTER, BEST, BEST], [2]), NOW);
    expect(free.map(({ id }) => id)).toEqual(["stove-3", "stove-1", "stove-0"]);
  });

  it("começa pelo fogão em que o jogador clicou, enquanto ele está livre", () => {
    expect(freeStoves(kitchenOf([PLAIN, BEST]), NOW, "stove-0")[0].id).toBe("stove-0");
    expect(freeStoves(kitchenOf([PLAIN, BEST], [0]), NOW, "stove-0")[0].id).toBe("stove-1");
  });
});

describe("pratos a caminho do servidor", () => {
  const chosen = [{ stoveId: "stove-1", recipeKey: COFFEE.key }];

  it("já ocupam o fogão e já estão pagos, pelo preço daquele fogão", () => {
    const kitchen = withChosenDishes(kitchenOf([PLAIN, BEST]), chosen, NOW);
    expect(freeStoves(kitchen, NOW).map(({ id }) => id)).toEqual(["stove-0"]);
    expect(kitchen.wallet.coins).toBe(1_000 - recipeAtStove(COFFEE, 3).cost);
  });

  it("não são cobrados de novo quando a resposta do servidor já chegou", () => {
    expect(withChosenDishes(kitchenOf([PLAIN, BEST], [1]), chosen, NOW).wallet.coins).toBe(1_000);
  });
});
