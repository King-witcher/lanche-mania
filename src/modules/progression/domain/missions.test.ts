import { findMission, type Mission } from "@/modules/catalog";
import { describe, expect, it } from "vitest";
import { isComplete, missionProgress, type WorldFacts } from "./missions";
import { tallyEvents } from "./tallies";

const facts: WorldFacts = { level: 1, expansionTier: 0, seats: 4, dishesOnCounters: 0, comfortLevel: 0, stars: 3, furnitureKeys: [] };

function mission(goal: Mission["goal"]): Mission {
  return { key: "test", title: "", description: "", tip: "", goal, reward: { coins: 0, premium: 0, xp: 0 } };
}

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
    const bought = tallyEvents([{ type: "decor_placed", count: 1 }]);
    expect(missionProgress(decor, 0, bought, facts)).toBe(1);

    const hire = findMission("reforco_na_equipe")!;
    const hired = tallyEvents([{ type: "waiter_hired", count: 1 }]);
    expect(isComplete(hire, missionProgress(hire, 0, hired, facts))).toBe(true);
  });

  it("counts the seats of the room, not the chairs bought", () => {
    const seats = findMission("mais_lugares")!;
    const bought = tallyEvents([{ type: "furniture_bought", kind: "chair", count: 2 }]);
    expect(isComplete(seats, missionProgress(seats, 0, bought, facts))).toBe(false);
    expect(isComplete(seats, missionProgress(seats, 0, [], { ...facts, seats: 6 }))).toBe(true);
  });

  it("clamps at the target and never goes down", () => {
    const m = mission({ type: "serve_customers", count: 10 });
    expect(missionProgress(m, 0, tallyEvents([{ type: "customers_served", count: 77 }]), facts)).toBe(10);
    expect(missionProgress(m, 6, [], facts)).toBe(6);
  });

  it("uses world facts for level and expansion goals", () => {
    const level = findMission("nivel_tres")!;
    expect(missionProgress(level, 0, [], { ...facts, level: 2 })).toBe(2);
    expect(isComplete(level, missionProgress(level, 2, [], { ...facts, level: 4 }))).toBe(true);

    const expand = mission({ type: "expand_cafe", tier: 1 });
    expect(missionProgress(expand, 0, [], { ...facts, expansionTier: 1 })).toBe(1);

    // Whoever already had it, for free or not, does not have to buy another.
    const comfort = findMission("casa_confortavel")!;
    expect(isComplete(comfort, missionProgress(comfort, 0, [], { ...facts, comfortLevel: 4 }))).toBe(true);
  });

  it("pede os pratos no balcão ao mesmo tempo, sem voltar atrás quando um deles acaba", () => {
    const menu = mission({ type: "have_menu", count: 3 });
    const cooked = tallyEvents([
      { type: "recipe_cooked", recipeKey: "cafe_coado", count: 1 },
      { type: "recipe_cooked", recipeKey: "pao_de_queijo", count: 1 },
      { type: "recipe_cooked", recipeKey: "misto_quente", count: 1 },
    ]);
    const after = (progress: number, dishesOnCounters: number) => missionProgress(menu, progress, cooked, { ...facts, dishesOnCounters });
    expect(after(0, 2)).toBe(2);
    expect(after(2, 1)).toBe(2);
    expect(isComplete(menu, after(2, 3))).toBe(true);
  });

  it("só conta para a nota alta quem comeu enquanto ela estava alta", () => {
    const wellRated = mission({ type: "serve_with_high_rating", count: 10 });
    const tallies = tallyEvents([
      { type: "customers_served", count: 50 },
      { type: "served_with_high_rating", count: 4 },
    ]);
    expect(missionProgress(wellRated, 0, tallies, facts)).toBe(4);
  });
});
