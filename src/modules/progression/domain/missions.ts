import { MISSIONS, type FurnitureKind, type Mission, type MissionGoal, type RecipeKey } from "@/modules/catalog";
import { subjectsOf, totalOf, type EventTally } from "./tallies";

/** Something the player did, reported by other modules (via `play`). */
export type ProgressEvent =
  | { type: "recipe_cooked"; recipeKey: RecipeKey; count: number }
  | { type: "customers_served"; count: number }
  | { type: "furniture_bought"; kind: FurnitureKind; count: number }
  | { type: "decor_placed"; count: number }
  | { type: "waiter_hired"; count: number };

/** Current world state, for goals that look at state instead of events. */
export type WorldFacts = { level: number; expansionTier: number };

export function missionTarget(goal: MissionGoal): number {
  switch (goal.type) {
    case "reach_level":
      return goal.level;
    case "expand_cafe":
      return goal.tier;
    default:
      return goal.count;
  }
}

/** How much of the goal is done, from the player's totals or the current world. */
function goalProgress(goal: MissionGoal, tallies: readonly EventTally[], facts: WorldFacts): number {
  switch (goal.type) {
    case "cook_recipe":
      return totalOf(tallies, "recipe_cooked", goal.recipeKey);
    case "cook_variety":
      return subjectsOf(tallies, "recipe_cooked").length;
    case "serve_customers":
      return totalOf(tallies, "customers_served");
    case "buy_furniture":
      return totalOf(tallies, "furniture_bought", goal.kind);
    case "place_decor":
      return totalOf(tallies, "decor_placed");
    case "hire_waiter":
      return totalOf(tallies, "waiter_hired");
    case "reach_level":
      return facts.level;
    case "expand_cafe":
      return facts.expansionTier;
  }
}

/**
 * Progress of an active mission, clamped to the target. `tallies` are the
 * player's totals since the start, so what was done before the mission
 * became active counts too (GDD §7). It never goes below `progress`.
 */
export function missionProgress(
  { goal }: Mission,
  progress: number,
  tallies: readonly EventTally[],
  facts: WorldFacts,
): number {
  return Math.min(missionTarget(goal), Math.max(progress, goalProgress(goal, tallies, facts)));
}

export function isComplete(mission: Mission, progress: number): boolean {
  return progress >= missionTarget(mission.goal);
}

/**
 * The guided path has one mission at a time: the first of the catalog not
 * claimed yet. Null when all of them were.
 */
export function nextMission(claimedKeys: ReadonlySet<string>): Mission | null {
  return MISSIONS.find((mission) => !claimedKeys.has(mission.key)) ?? null;
}
