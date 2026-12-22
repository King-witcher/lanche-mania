import { describe, expect, it } from "vitest";
import { findMission, MISSIONS, STARTING_STATE, xpToReachLevel, type FurnitureKind } from "@/modules/catalog";
import type { CounterView, StoveView } from "@/modules/kitchen/client";
import { MINUTE, SECOND } from "@/shared/kernel";
import type { GameSnapshot } from "../../application/snapshot";
import { missionShopSection, nextStep } from "./next-step";

const NOW = 1_800_000_000_000;

type Setup = {
  stoves?: Partial<StoveView>[];
  counters?: Partial<CounterView>[];
  coins?: number;
  level?: number;
  /** Chairs next to the two tables of a new café. */
  chairs?: number;
  progress?: { key: string; progress: number; target: number; completed?: boolean };
};

function snapshotWith({ stoves = [{}], counters = [{}], coins = 500, level = 1, chairs = 4, progress }: Setup): GameSnapshot {
  const furniture = (kind: FurnitureKind, furnitureKey: string, count: number) =>
    Array.from({ length: count }, (_, i) => ({ id: `${kind}-${i}`, furnitureKey, kind, x: i, y: 0, rotation: 0 as const }));
  return {
    serverNow: NOW,
    player: { id: "p", username: "p", displayName: "P" },
    wallet: { coins, premium: 0 },
    progress: {
      xp: xpToReachLevel(level),
      level,
      xpForCurrentLevel: xpToReachLevel(level),
      xpForNextLevel: xpToReachLevel(level + 1),
      missions: progress ? [{ completed: false, claimed: false, ...progress }] : [],
      servedRecipeKeys: [],
    },
    cafe: {
      tier: 0,
      size: 10,
      floorKey: STARTING_STATE.floorKey,
      wallKey: STARTING_STATE.wallKey,
      doorKey: STARTING_STATE.doorKey,
      ownedSurfaceKeys: [],
      items: [...furniture("table", "mesa_quadrada", 2), ...furniture("chair", "cadeira_madeira", chairs)],
      seats: chairs,
      decorScore: 0,
    },
    kitchen: {
      stoves: stoves.map((stove, i) => ({
        id: `stove-${i}`,
        recipeKey: null,
        prepStepsDone: 0,
        cookingStartedAt: null,
        readyAt: null,
        spoilsAt: null,
        ...stove,
      })),
      counters: counters.map((counter, i) => ({
        id: `counter-${i}`,
        recipeKey: null,
        servings: 0,
        pricePerServing: 0,
        filledAt: null,
        ...counter,
      })),
    },
    dining: {
      reputation: 50,
      waiters: [{ id: "w", name: "W" }],
      customersServedTotal: 0,
      customersMissedTotal: 0,
      lastSimulatedAt: NOW,
      customersPerHour: 20,
    },
    lastSync: { customersServed: 0, customersMissed: 0, coinsEarned: 0, xpEarned: 0, reputationChange: 0, sales: [] },
    notices: [],
    neighbors: [],
  };
}

const step = (missionKey: string, setup: Setup) => nextStep(findMission(missionKey)!, snapshotWith(setup), NOW);
const onStove = (stoveId: string) => ({ kind: "stove", stoveId });

const cooking = (recipeKey: string, msLeft: number): Partial<StoveView> => ({
  recipeKey,
  cookingStartedAt: NOW - MINUTE,
  readyAt: NOW + msLeft,
  spoilsAt: NOW + msLeft + MINUTE,
});
const ready = (recipeKey: string) => cooking(recipeKey, -SECOND);
const spoiled = (recipeKey: string) => cooking(recipeKey, -2 * MINUTE);

describe("nextStep: cooking the first coffee", () => {
  it("follows the stove from empty to served", () => {
    const at = (stove: Partial<StoveView>) => step("primeiro_cafe", { stoves: [stove] });

    expect(at({})).toEqual({ text: "Toque no fogão e escolha Café coado.", target: onStove("stove-0") });
    expect(at({ recipeKey: "cafe_coado" })).toEqual({ text: "Toque no fogão: Moer os grãos.", target: onStove("stove-0") });
    expect(at(cooking("cafe_coado", 40 * SECOND))).toEqual({ text: "Café coado fica pronto em 40 s.", target: null });
    expect(at(ready("cafe_coado"))).toEqual({
      text: "Café coado: toque no fogão para servir no balcão.",
      target: onStove("stove-0"),
    });
    expect(at(spoiled("cafe_coado")).text).toMatch(/limpar/);
  });

  it("does not ask for a second batch when one on the stove is enough", () => {
    const stoves = [{}, cooking("cafe_coado", 40 * SECOND)];
    expect(step("primeiro_cafe", { stoves }).target).toBeNull();
  });

  it("frees a stove when all are busy with other dishes", () => {
    const stoves = [cooking("pao_de_queijo", 5 * MINUTE), ready("pao_de_queijo")];
    expect(step("primeiro_cafe", { stoves }).target).toEqual(onStove("stove-1"));
    expect(step("primeiro_cafe", { stoves: stoves.slice(0, 1) }).text).toBe("Os fogões estão ocupados: um termina em 5 min.");
  });

  it("sells something cheaper first when the dish is too expensive", () => {
    const stoves = [{}, ready("cafe_coado")];
    expect(step("prato_especial", { level: 3, coins: 20, stoves })).toEqual({
      text: expect.stringMatching(/^Faltam \d+ moedas para Brigadeiro\. Café coado: toque no fogão/),
      target: onStove("stove-1"),
    });
  });

  it("says when no counter can take the dish", () => {
    const counters = [{ recipeKey: "pao_de_queijo", servings: 3 }];
    expect(step("primeiro_cafe", { stoves: [ready("cafe_coado")], counters })).toMatchObject({
      text: expect.stringMatching(/balcão livre/),
      target: null,
    });
  });
});

describe("nextStep: serving and leveling up", () => {
  const food = [{ recipeKey: "cafe_coado", servings: 8 }];

  it("waits while there is food and cooks when the counter is empty", () => {
    expect(step("primeiros_clientes", { counters: food, stoves: [ready("cafe_coado")] }).target).toBeNull();
    expect(step("primeiros_clientes", {}).target).toEqual(onStove("stove-0"));
  });

  it("counts the XP left for a level", () => {
    const xp = xpToReachLevel(3) - xpToReachLevel(2);
    expect(step("nivel_tres", { level: 2, counters: food }).text).toBe(`Faltam ${xp} XP para o nível 3: continue servindo.`);
  });

  it("asks for XP when the level does not allow the purchase yet", () => {
    expect(step("segundo_balcao", { level: 3, counters: food }).text).toMatch(/XP para o nível 4/);
  });
});

describe("nextStep: buying", () => {
  const food = [{ recipeKey: "cafe_coado", servings: 8 }];
  const progress = { key: "mais_lugares", progress: 0, target: 2 };

  it("leads to the right shop section, with what is left to buy", () => {
    expect(step("mais_lugares", { progress })).toEqual({
      text: "Compre mais 2 cadeiras na Loja.",
      target: { kind: "shop", section: "chair" },
    });
    expect(step("mais_lugares", { progress: { ...progress, progress: 1 } }).text).toBe("Compre mais uma cadeira na Loja.");
  });

  it("says how much money is missing instead of sending to the shop", () => {
    expect(step("mais_lugares", { coins: 10, counters: food })).toEqual({
      text: "Faltam 15 moedas para uma cadeira: continue servindo.",
      target: null,
    });
  });

  it("asks for a table when every side of the tables has a chair", () => {
    const { goal } = findMission("mesa_nova")!;
    expect(missionShopSection(goal, snapshotWith({ chairs: 7 }).cafe)).toBe("chair");
    expect(missionShopSection(goal, snapshotWith({ chairs: 8 }).cafe)).toBe("table");
  });

  it("opens the staff panel to hire", () => {
    expect(step("reforco_na_equipe", { level: 3 }).target).toEqual({ kind: "panel", panel: "staff" });
  });
});

it("has something to say for every mission, and leads to the reward when it is done", () => {
  for (const { key } of MISSIONS) {
    expect(step(key, { level: 30 }).text, key).not.toMatch(/undefined|NaN/);
    const done = step(key, { progress: { key, progress: 1, target: 1, completed: true } });
    expect(done.target).toEqual({ kind: "panel", panel: "missions" });
  }
});
