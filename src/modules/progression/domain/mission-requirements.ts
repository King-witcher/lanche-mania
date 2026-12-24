import {
  findExpansion,
  FURNITURE,
  levelForWaiters,
  POTIONS,
  RECIPES,
  SEASONINGS,
  STARTING_STATE,
  type FurnitureKind,
  type MissionGoal,
} from "@/modules/catalog";

/** The door works from the start, but its lesson waits until there is food for a while on the counters. */
const CLOSING_LESSON_LEVEL = 2;

/**
 * Lowest player level at which the goal can be worked on; 1 when nothing
 * locks it. Reaching a level is not locked by anything: it only takes XP.
 */
export function missionUnlockLevel(goal: MissionGoal): number {
  switch (goal.type) {
    case "cook_recipe":
      return RECIPES.find((recipe) => recipe.key === goal.recipeKey)?.unlockLevel ?? 1;
    case "cook_variety":
      return levelWithRecipes(goal.count);
    case "buy_furniture":
      return furnitureUnlockLevel(goal.kind);
    case "have_seats":
      return furnitureUnlockLevel("chair");
    case "place_decor":
      return furnitureUnlockLevel("decor");
    case "expand_cafe":
      return findExpansion(goal.tier)?.unlockLevel ?? 1;
    case "hire_waiter":
      return levelForWaiters(STARTING_STATE.waiters + goal.count) ?? 1;
    case "season_servings":
      return Math.min(...SEASONINGS.map(({ unlockLevel }) => unlockLevel));
    case "use_potions":
      return Math.min(...POTIONS.map(({ unlockLevel }) => unlockLevel));
    case "schedule_closing":
      return CLOSING_LESSON_LEVEL;
    case "serve_customers":
    case "serve_at_five_stars":
    case "reach_level":
      return 1;
  }
}

function furnitureUnlockLevel(kind?: FurnitureKind): number {
  return Math.min(...FURNITURE.filter((f) => !kind || f.kind === kind).map((f) => f.unlockLevel));
}

/** Level at which `count` different recipes are unlocked. */
function levelWithRecipes(count: number): number {
  const levels = RECIPES.map((recipe) => recipe.unlockLevel).sort((a, b) => a - b);
  return levels[Math.min(count, levels.length) - 1];
}
