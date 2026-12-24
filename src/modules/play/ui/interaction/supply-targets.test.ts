import { describe, expect, it } from "vitest";
import { findSupply } from "@/modules/catalog";
import { HOUR, MINUTE, SECOND } from "@/shared/kernel";
import { NOW, snapshotWith, type Setup } from "../guide/snapshot-fixture";
import { supplyTargets, whyNoTarget } from "./supply-targets";

const targets = (supplyKey: string, setup: Setup) => supplyTargets(findSupply(supplyKey)!, snapshotWith(setup).kitchen, NOW);
const why = (supplyKey: string, setup: Setup) => whyNoTarget(findSupply(supplyKey)!, snapshotWith(setup).kitchen, NOW);
const cooking = (startedAgo: number, left: number, potionKey: string | null = null) => ({
  recipeKey: "lasanha",
  cookingStartedAt: NOW - startedAgo,
  readyAt: NOW + left,
  spoilsAt: NOW + left + HOUR,
  potionKey,
});

describe("supplyTargets", () => {
  it("shows on each counter what the seasoning adds there, and skips the ones it does not go on", () => {
    const counters = [{ recipeKey: "lasanha", servings: 9 }, { recipeKey: "feijoada", servings: 9 }, { recipeKey: "cafe_coado", servings: 9 }, {}];
    expect(targets("cheiro_verde", { counters })).toEqual({ "counter-0": "+12", "counter-1": "+18" });
  });

  it("points a sweet seasoning to the drinks it suits", () => {
    const counters = [
      { recipeKey: "milk_shake", servings: 9 },
      { recipeKey: "limonada_suica", servings: 9 },
    ];
    expect(targets("canela", { counters })).toEqual({ "counter-0": "+14" });
  });

  it("shows on each stove what the potion takes off, without the seconds", () => {
    const stoves = [cooking(0, 8 * HOUR), cooking(7 * HOUR, 5 * MINUTE + SECOND), cooking(0, 8 * HOUR, "pocao_ligeira"), cooking(HOUR, -MINUTE), {}];
    expect(targets("pocao_ligeira", { stoves })).toEqual({ "stove-0": "−1 h", "stove-1": "−6 min" });
  });
});

describe("whyNoTarget", () => {
  it("tells a missing dish from one that already took it", () => {
    const seasoned = { recipeKey: "lasanha", servings: 9, seasoningKey: "pimenta", seasonedServings: 9 };
    expect(why("cheiro_verde", { counters: [seasoned] })).toBe("já temperado");
    expect(why("cheiro_verde", { counters: [{ recipeKey: "milk_shake", servings: 9 }] })).toBe("sem salgado");
    expect(why("canela", { counters: [seasoned, { recipeKey: "limonada_suica", servings: 9 }] })).toBe("sem prato certo");
    const shake = { recipeKey: "milk_shake", servings: 9, seasoningKey: "canela", seasonedServings: 9 };
    expect(why("canela", { counters: [shake] })).toBe("já temperado");
    expect(why("pocao_ligeira", { stoves: [cooking(0, 8 * HOUR, "pocao_ligeira"), {}] })).toBe("já tem poção");
    expect(why("pocao_ligeira", { stoves: [cooking(HOUR, -MINUTE), {}] })).toBe("nada no fogo");
  });
});
