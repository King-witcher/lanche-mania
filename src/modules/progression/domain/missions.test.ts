import { MISSIONS, findMission, type Mission } from "@/modules/catalog";
import { describe, expect, it } from "vitest";
import { applyEvents, initialMissions, isComplete, missionsUnlockedBy, type WorldFacts } from "./missions";

const facts: WorldFacts = { level: 1, expansionTier: 0 };

function mission(goal: Mission["goal"]): Mission {
  return { key: "test", title: "", description: "", goal, reward: { coins: 0, premium: 0, xp: 0 } };
}

describe("mission chain", () => {
  it("starts with the missions that require nothing", () => {
    expect(initialMissions().map((m) => m.key)).toEqual(
      MISSIONS.filter((m) => !m.requires).map((m) => m.key),
    );
  });

  it("unlocks the next mission when one is claimed", () => {
    const first = initialMissions()[0];
    const next = missionsUnlockedBy(first.key);
    expect(next.length).toBeGreaterThan(0);
    expect(next.every((m) => m.requires === first.key)).toBe(true);
  });
});

describe("applyEvents", () => {
  it("counts only matching recipes", () => {
    const m = mission({ type: "cook_recipe", recipeKey: "pao_de_queijo", count: 3 });
    const progress = applyEvents(
      m,
      0,
      [
        { type: "recipe_cooked", recipeKey: "pao_de_queijo", count: 2 },
        { type: "recipe_cooked", recipeKey: "cafe_coado", count: 5 },
        { type: "customers_served", count: 4 },
      ],
      facts,
    );
    expect(progress).toBe(2);
    expect(isComplete(m, progress)).toBe(false);
  });

  it("accumulates across calls and clamps at the target", () => {
    const m = mission({ type: "serve_customers", count: 10 });
    const once = applyEvents(m, 0, [{ type: "customers_served", count: 6 }], facts);
    const twice = applyEvents(m, once, [{ type: "customers_served", count: 6 }], facts);
    expect(twice).toBe(10);
    expect(isComplete(m, twice)).toBe(true);
  });

  it("filters furniture by kind when the goal has one", () => {
    const m = mission({ type: "buy_furniture", kind: "table", count: 1 });
    const events = [{ type: "furniture_bought", kind: "chair", count: 2 }] as const;
    expect(applyEvents(m, 0, events, facts)).toBe(0);
  });

  it("uses world facts for level and expansion goals, even without events", () => {
    const level = findMission("nivel_tres")!;
    expect(applyEvents(level, 0, [], { level: 2, expansionTier: 0 })).toBe(2);
    expect(isComplete(level, applyEvents(level, 2, [], { level: 4, expansionTier: 0 }))).toBe(true);

    const expand = mission({ type: "expand_cafe", tier: 1 });
    expect(applyEvents(expand, 0, [], { level: 1, expansionTier: 1 })).toBe(1);
  });
});
