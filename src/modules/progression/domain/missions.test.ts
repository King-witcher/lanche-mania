import { MISSIONS, findMission, type Mission } from "@/modules/catalog";
import { describe, expect, it } from "vitest";
import { isComplete, missionProgress, nextMission, type WorldFacts } from "./missions";
import { tallyEvents } from "./tallies";

const facts: WorldFacts = { level: 1, expansionTier: 0 };

function mission(goal: Mission["goal"]): Mission {
  return { key: "test", title: "", description: "", tip: "", goal, reward: { coins: 0, premium: 0, xp: 0 } };
}

describe("nextMission", () => {
  const [first, second, third] = MISSIONS;

  it("follows the order of the catalog, one at a time", () => {
    expect(nextMission(new Set())).toBe(first);
    expect(nextMission(new Set([first.key]))).toBe(second);
  });

  it("goes back for a mission inserted before the ones already claimed", () => {
    expect(nextMission(new Set([first.key, third.key]))).toBe(second);
  });

  it("ends when everything was claimed", () => {
    expect(nextMission(new Set(MISSIONS.map((m) => m.key)))).toBeNull();
  });
});

describe("missionProgress", () => {
  it("counts only matching recipes", () => {
    const m = mission({ type: "cook_recipe", recipeKey: "pao_de_queijo", count: 3 });
    const tallies = tallyEvents([
      { type: "recipe_cooked", recipeKey: "pao_de_queijo", count: 1 },
      { type: "recipe_cooked", recipeKey: "cafe_coado", count: 5 },
      { type: "recipe_cooked", recipeKey: "pao_de_queijo", count: 1 },
      { type: "customers_served", count: 4 },
    ]);
    const progress = missionProgress(m, 0, tallies, facts);
    expect(progress).toBe(2);
    expect(isComplete(m, progress)).toBe(false);
  });

  it("counts every recipe or kind when the goal names none", () => {
    const tallies = tallyEvents([
      { type: "furniture_bought", kind: "chair", count: 2 },
      { type: "furniture_bought", kind: "table", count: 1 },
    ]);
    expect(missionProgress(mission({ type: "buy_furniture", count: 5 }), 0, tallies, facts)).toBe(3);
    expect(missionProgress(mission({ type: "buy_furniture", kind: "table", count: 5 }), 0, tallies, facts)).toBe(1);
  });

  it("counts each recipe once for variety", () => {
    const tallies = tallyEvents([
      { type: "recipe_cooked", recipeKey: "cafe_coado", count: 9 },
      { type: "recipe_cooked", recipeKey: "pao_de_queijo", count: 1 },
      { type: "furniture_bought", kind: "chair", count: 1 },
    ]);
    const cookedNone = { eventType: "recipe_cooked" as const, subject: "misto_quente", total: 0 };
    expect(missionProgress(mission({ type: "cook_variety", count: 6 }), 0, [...tallies, cookedNone], facts)).toBe(2);
  });

  it("starts a new mission from what was done before it", () => {
    const decor = findMission("ambiente_agradavel")!;
    const twoBought = tallyEvents([{ type: "decor_placed", count: 2 }]);
    expect(missionProgress(decor, 0, twoBought, facts)).toBe(2);

    const hire = findMission("reforco_na_equipe")!;
    const hired = tallyEvents([{ type: "waiter_hired", count: 1 }]);
    expect(isComplete(hire, missionProgress(hire, 0, hired, facts))).toBe(true);
  });

  it("clamps at the target and never goes down", () => {
    const m = mission({ type: "serve_customers", count: 10 });
    expect(missionProgress(m, 0, tallyEvents([{ type: "customers_served", count: 77 }]), facts)).toBe(10);
    expect(missionProgress(m, 6, [], facts)).toBe(6);
  });

  it("uses world facts for level and expansion goals", () => {
    const level = findMission("nivel_tres")!;
    expect(missionProgress(level, 0, [], { level: 2, expansionTier: 0 })).toBe(2);
    expect(isComplete(level, missionProgress(level, 2, [], { level: 4, expansionTier: 0 }))).toBe(true);

    const expand = mission({ type: "expand_cafe", tier: 1 });
    expect(missionProgress(expand, 0, [], { level: 1, expansionTier: 1 })).toBe(1);
  });
});
