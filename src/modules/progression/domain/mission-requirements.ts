import {
  EXPANSIONS,
  FURNITURE,
  MAX_LEVEL,
  maxWaitersForLevel,
  RECIPES,
  STARTING_STATE,
  type FurnitureKind,
  type MissionGoal,
} from "@/modules/catalog";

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
    case "place_decor":
      return furnitureUnlockLevel("decor");
    case "expand_cafe":
      return EXPANSIONS.find((expansion) => expansion.tier === goal.tier)?.unlockLevel ?? 1;
    case "hire_waiter":
      return levelWithWaiters(STARTING_STATE.waiters + goal.count);
    case "serve_customers":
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
  return levels[count - 1] ?? MAX_LEVEL;
}

function levelWithWaiters(waiters: number): number {
  let level = 1;
  while (level < MAX_LEVEL && maxWaitersForLevel(level) < waiters) level++;
  return level;
}
