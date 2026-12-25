import { MISSIONS, RECIPES } from "@/modules/catalog";
import { describe, expect, it } from "vitest";
import { levelForXp } from "./levels";
import { missionUnlockLevel } from "./mission-requirements";

describe("missionUnlockLevel", () => {
  it("is the level that unlocks what the goal asks for", () => {
    expect(missionUnlockLevel({ type: "serve_customers", count: 500 })).toBe(1);
    expect(missionUnlockLevel({ type: "buy_furniture", kind: "chair", count: 2 })).toBe(1);
    expect(missionUnlockLevel({ type: "buy_furniture", kind: "counter", count: 1 })).toBe(2);
    expect(missionUnlockLevel({ type: "buy_furniture", kind: "stove", count: 1 })).toBe(4);
    expect(missionUnlockLevel({ type: "cook_recipe", recipeKey: "feijoada", count: 1 })).toBe(10);
    expect(missionUnlockLevel({ type: "expand_cafe", tier: 2 })).toBe(10);
    expect(missionUnlockLevel({ type: "improve_comfort", level: 1 })).toBe(12);
    // The café comes with two counters, and more of them are only for sale from level 2 on.
    expect(missionUnlockLevel({ type: "have_menu", count: 3 })).toBe(2);
    // One waiter comes with the café: hiring two needs three slots.
    expect(missionUnlockLevel({ type: "hire_waiter", count: 2 })).toBe(7);
  });

  it("asks variety for a level with enough recipes", () => {
    expect(missionUnlockLevel({ type: "cook_variety", count: 2 })).toBe(1);
    expect(missionUnlockLevel({ type: "cook_variety", count: 5 })).toBe(2);
    expect(missionUnlockLevel({ type: "cook_variety", count: 6 })).toBe(3);
  });
});

/** The path must never get stuck on something the player cannot buy or cook yet. */
describe("guided path", () => {
  it("only asks for what the missions before it already unlocked", () => {
    const leastXpPerCustomer = Math.min(...RECIPES.map(({ xpPerServing }) => xpPerServing));
    let reached = 1;
    let rewardXp = 0;
    let served = 0;
    const stuck: string[] = [];
    for (const { key, goal, reward } of MISSIONS) {
      const guaranteed = Math.max(reached, levelForXp(rewardXp + served * leastXpPerCustomer));
      const needed = missionUnlockLevel(goal);
      if (needed > guaranteed) stuck.push(`${key}: needs level ${needed}, only ${guaranteed} is certain`);

      if (goal.type === "reach_level") reached = Math.max(reached, goal.level);
      if (goal.type === "serve_customers") served = Math.max(served, goal.count);
      rewardXp += reward.xp;
    }
    expect(stuck).toEqual([]);
  });
});
