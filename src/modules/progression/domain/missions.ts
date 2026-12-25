import type { FurnitureKind, Mission, MissionGoal, RecipeKey } from "@/modules/catalog";
import { subjectsOf, totalOf, type EventTally } from "./tallies";

/** What missions count, in totals since the start. */
export type MissionEvent =
  | { type: "recipe_cooked"; recipeKey: RecipeKey; count: number }
  | { type: "customers_served"; count: number }
  /** Those of them who ate while the rating was high. */
  | { type: "served_with_high_rating"; count: number }
  | { type: "furniture_bought"; kind: FurnitureKind; count: number }
  | { type: "decor_placed"; count: number }
  | { type: "waiter_hired"; count: number }
  /** Servings on a counter that got a seasoning. */
  | { type: "servings_seasoned"; count: number }
  | { type: "potion_used"; count: number };

/** Something the player did, reported by other modules (via `play`) in the order it happened. */
export type ProgressEvent =
  | MissionEvent
  /** Customers of the hall who had these many different dishes to choose from. */
  | { type: "served_with_choice"; dishes: number; count: number }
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
  /** Different dishes on the counters. */
  dishesOnCounters: number;
  comfortLevel: number;
  /** Rating of the café, in whole stars. */
  stars: number;
  /** Furniture the player has, in the room or in the chest. */
  furnitureKeys: readonly string[];
};

export function missionTarget(goal: MissionGoal): number {
  switch (goal.type) {
    case "reach_level":
    case "improve_comfort":
      return goal.level;
    case "expand_cafe":
      return goal.tier;
    case "reach_stars":
      return goal.stars;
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
    case "serve_with_high_rating":
      return totalOf(tallies, "served_with_high_rating");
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
    case "reach_level":
      return facts.level;
    case "expand_cafe":
      return facts.expansionTier;
    case "have_seats":
      return facts.seats;
    case "have_menu":
      return facts.dishesOnCounters;
    case "improve_comfort":
      return facts.comfortLevel;
    case "reach_stars":
      return facts.stars;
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
