import { MISSIONS, type FurnitureKind, type Mission, type MissionGoal, type RecipeKey } from "@/modules/catalog";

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

/** How much one event advances a goal (0 when unrelated). */
function eventProgress(goal: MissionGoal, event: ProgressEvent): number {
  switch (goal.type) {
    case "cook_recipe":
      return event.type === "recipe_cooked" && (!goal.recipeKey || goal.recipeKey === event.recipeKey)
        ? event.count
        : 0;
    case "serve_customers":
      return event.type === "customers_served" ? event.count : 0;
    case "buy_furniture":
      return event.type === "furniture_bought" && (!goal.kind || goal.kind === event.kind)
        ? event.count
        : 0;
    case "place_decor":
      return event.type === "decor_placed" ? event.count : 0;
    case "hire_waiter":
      return event.type === "waiter_hired" ? event.count : 0;
    case "reach_level":
    case "expand_cafe":
      return 0;
  }
}

/**
 * New progress of an active mission. Event goals add up events (the caller
 * only passes events that happened while the mission was active); fact
 * goals mirror the current state. Result is clamped to the target.
 */
export function applyEvents(
  mission: Mission,
  progress: number,
  events: readonly ProgressEvent[],
  facts: WorldFacts,
): number {
  const { goal } = mission;
  const target = missionTarget(goal);
  let next: number;
  if (goal.type === "reach_level") next = facts.level;
  else if (goal.type === "expand_cafe") next = facts.expansionTier;
  else next = events.reduce((sum, event) => sum + eventProgress(goal, event), progress);
  return Math.min(target, Math.max(progress, next));
}

export function isComplete(mission: Mission, progress: number): boolean {
  return progress >= missionTarget(mission.goal);
}

/** Missions active for a brand-new player: those without `requires`. */
export function initialMissions(): Mission[] {
  return MISSIONS.filter((m) => !m.requires);
}

/** Missions that become active once `claimedKey` is claimed. */
export function missionsUnlockedBy(claimedKey: string): Mission[] {
  return MISSIONS.filter((m) => m.requires === claimedKey);
}
