import { findFurniture, findRecipe, shopKeyOf, type ChallengeGoal, type StyleLineKey } from "@/modules/catalog";
import type { ProgressEvent, WorldFacts } from "../missions";

/** `seen`: what a goal about different things already counted, so nothing counts twice. */
export type ChallengeState = { progress: number; seen: readonly string[] };

export const NOT_STARTED: ChallengeState = { progress: 0, seen: [] };

export function isDone(goal: ChallengeGoal, { progress }: ChallengeState): boolean {
  return progress >= goal.count;
}

/** From zero, except for what is about the player's things: the pieces they already have count. */
export function startingState(goal: ChallengeGoal, furnitureKeys: readonly string[]): ChallengeState {
  if (goal.type !== "line_pieces") return NOT_STARTED;
  return { ...NOT_STARTED, progress: Math.min(goal.count, piecesOfLine(goal.line, furnitureKeys)) };
}

/**
 * What still counts once the deadline passed, until the player comes back and
 * the challenge closes: only what the hall sold by itself. A visit to a
 * neighbor after the deadline is something they did too late.
 */
export function lateEvents(events: readonly ProgressEvent[]): ProgressEvent[] {
  return events.filter(({ type }) => type === "customers_served" || type === "served_with_choice" || type === "dish_sold");
}

/**
 * The challenge after what just happened, never past its target. It only sees
 * what happens while it is open: unlike missions, the past does not count.
 * Returns the same state when nothing changed.
 */
export function advance(
  goal: ChallengeGoal,
  state: ChallengeState,
  events: readonly ProgressEvent[],
  facts: WorldFacts,
  /** `gameDay` of now. */
  today: number,
): ChallengeState {
  let next = state;
  for (const event of events) {
    // Once done it stays done, whatever happens next in the same batch.
    if (isDone(goal, next)) break;
    next = afterEvent(goal, next, event, today);
  }
  if (goal.type === "line_pieces") next = { ...next, progress: piecesOfLine(goal.line, facts.furnitureKeys) };
  const progress = Math.min(goal.count, next.progress);
  return progress === state.progress && next.seen.length === state.seen.length ? state : { ...next, progress };
}

function afterEvent(goal: ChallengeGoal, state: ChallengeState, event: ProgressEvent, today: number): ChallengeState {
  switch (goal.type) {
    case "serve_customers":
      return event.type === "customers_served" ? plus(state, event.count) : state;
    case "serve_with_choice":
      return event.type === "served_with_choice" && event.dishes >= goal.dishes ? plus(state, event.count) : state;
    case "earn_coins":
      return event.type === "dish_sold" ? plus(state, event.coins) : state;
    case "sell_dish":
      return event.type === "dish_sold" && event.recipeKey === goal.recipeKey ? plus(state, event.count) : state;
    case "sell_different": {
      if (event.type !== "dish_sold") return state;
      return findRecipe(event.recipeKey)?.course === goal.course ? withSeen(state, event.recipeKey) : state;
    }
    case "sell_every_course": {
      const course = event.type === "dish_sold" ? findRecipe(event.recipeKey)?.course : undefined;
      return course ? withSeen(state, course) : state;
    }
    case "cook_dish":
      return event.type === "recipe_cooked" && event.recipeKey === goal.recipeKey ? plus(state, event.count) : state;
    case "cook_different":
      if (event.type !== "recipe_cooked") return state;
      return (findRecipe(event.recipeKey)?.cookMs ?? 0) >= goal.minCookMs ? withSeen(state, event.recipeKey) : state;
    case "visit_neighbors":
      return event.type === "neighbor_helped" || event.type === "ate_at_neighbor" ? withSeen(state, `day_${today}`) : state;
    case "eat_at_neighbors":
      return event.type === "ate_at_neighbor" ? plus(state, event.servings) : state;
    case "buy_item":
      return event.type === "item_bought" && event.itemKey === goal.itemKey ? plus(state, 1) : state;
    // The pieces of a line are counted from what the player has. A goal saved by another version of the game stays as it is until it expires.
    default:
      return state;
  }
}

function plus(state: ChallengeState, count: number): ChallengeState {
  return { ...state, progress: state.progress + count };
}

function withSeen(state: ChallengeState, what: string): ChallengeState {
  if (state.seen.includes(what)) return state;
  const seen = [...state.seen, what];
  return { progress: seen.length, seen };
}

/** Different pieces: five equal chairs are one. */
export function piecesOfLine(line: StyleLineKey, furnitureKeys: readonly string[]): number {
  return [...new Set(furnitureKeys.map(shopKeyOf))].filter((key) => findFurniture(key)?.line === line).length;
}
