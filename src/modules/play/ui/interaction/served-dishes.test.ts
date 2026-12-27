import { describe, expect, it } from "vitest";
import { NOW, snapshotWith } from "../guide/snapshot-fixture";
import { withEmptiedStoves } from "./served-dishes";

const ready = (recipeKey: string) => ({ recipeKey, cookingStartedAt: NOW - 2, readyAt: NOW - 1, spoilsAt: NOW + 9 });
const served = (stoveId: string, recipeKey: string, servings = 10) => ({ stoveId, recipeKey, readyAt: NOW - 1, servings });
const { kitchen } = snapshotWith({ stoves: [ready("cafe_coado"), ready("cafe_coado"), ready("pao_de_queijo")], counters: [{}, {}] });

describe("pratos a caminho do balcão", () => {
  it("pratos iguais dividem o balcão, e outro prato vai para o próximo", () => {
    const after = withEmptiedStoves(kitchen, [served("stove-0", "cafe_coado"), served("stove-2", "pao_de_queijo"), served("stove-1", "cafe_coado")]);
    expect(after.stoves.every(({ recipeKey }) => recipeKey === null)).toBe(true);
    expect(after.counters).toMatchObject([
      { recipeKey: "cafe_coado", servings: 20 },
      { recipeKey: "pao_de_queijo", servings: 10 },
    ]);
  });

  it("não contam duas vezes quando a resposta do servidor já chegou", () => {
    const answered = withEmptiedStoves(kitchen, [served("stove-0", "cafe_coado")]);
    expect(withEmptiedStoves(answered, [served("stove-0", "cafe_coado")])).toEqual(answered);
  });

  it("prato estragado só libera o fogão", () => {
    const after = withEmptiedStoves(kitchen, [served("stove-0", "cafe_coado", 0)]);
    expect(after.stoves[0].recipeKey).toBeNull();
    expect(after.counters).toEqual(kitchen.counters);
  });
});
