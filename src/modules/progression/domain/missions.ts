import type { FurnitureKind, Mission, MissionGoal, RecipeKey } from "@/modules/catalog";
import { subjectsOf, totalOf, type EventTally } from "./tallies";

/** What missions count, in totals since the start. */
export type MissionEvent =
  | { type: "recipe_cooked"; recipeKey: RecipeKey; count: number }
  | { type: "customers_served"; count: number }
  /** Those of them who left the rating at 5 stars. */
  | { type: "served_at_five_stars"; count: number }
  | { type: "furniture_bought"; kind: FurnitureKind; count: number }
  | { type: "decor_placed"; count: number }
  | { type: "waiter_hired"; count: number }
  /** Servings on a counter that got a seasoning. */
  | { type: "servings_seasoned"; count: number }
  | { type: "potion_used"; count: number }
  | { type: "closing_scheduled"; count: number };

/** Something the player did, reported by other modules (via `play`) in the order it happened. */
export type ProgressEvent =
  | MissionEvent
  | { type: "customers_missed"; count: number }
  /** Servings of a dish eaten in the hall. */
  | { type: "dish_sold"; recipeKey: RecipeKey; count: number; coins: number }
  /** Furniture, floor, wall or door. */
  | { type: "item_bought"; itemKey: string }
  | { type: "neighbor_helped" }
  | { type: "ate_at_neighbor"; servings: number };

/** Current world state, for goals that look at state instead of events. */
export type WorldFacts = {
  level: number;
  expansionTier: number;
  /** Chairs that count as a seat, not every chair in the room. */
  seats: number;
  /** What stands in the room; the chest is out. */
  furnitureKeys: readonly string[];
};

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
    case "serve_at_five_stars":
      return totalOf(tallies, "served_at_five_stars");
    case "buy_furniture":
      return totalOf(tallies, "furniture_bought", goal.kind);
    case "place_decor":
      return totalOf(tallies, "decor_placed");
    case "hire_waiter":
      return totalOf(tallies, "waiter_hired");
    case "season_servings":
      return totalOf(tallies, "servings_seasoned");
    case "use_potions":
      return totalOf(tallies, "potion_used");
    case "schedule_closing":
      return totalOf(tallies, "closing_scheduled");
    case "reach_level":
      return facts.level;
    case "expand_cafe":
      return facts.expansionTier;
    case "have_seats":
      return facts.seats;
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
