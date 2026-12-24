import type { Recipe } from "@/modules/catalog";
import { HOUR, MINUTE, SECOND } from "@/shared/kernel";

/**
 * What to cook. The hall sells at most `flow` servings an hour, so the best menu
 * mixes two dishes: one that pays the most for each customer and a faster one that
 * keeps the counters from running out. Two are enough: it is a linear program with
 * two limits (stoves and customers).
 */

/** Coins the bot would trade for 1 XP. Found by simulating the way to level 30 (docs/decisions/vizinhos.md). */
const COINS_PER_XP = 8;
/** Time an emptied stove waits for the bot. */
const TURNOVER_MS = 30 * SECOND;
/** Food the counters should never go below, in time. */
const SAFETY_MS = 5 * MINUTE;
/** Food worth having ready; more only ties coins up while better dishes unlock. */
const MAX_STOCK_MS = 3 * HOUR;

/** What a sold serving is worth, in coins, to customers who pay `decorFactor` times the dish. */
export function servingValue(recipe: Recipe, decorFactor = 1): number {
  return decorFactor * (recipe.pricePerServing + COINS_PER_XP * recipe.xpPerServing) - recipe.cost / recipe.servings;
}

export function servingsPerHour(recipe: Recipe): number {
  return (recipe.servings * HOUR) / (recipe.cookMs + TURNOVER_MS);
}

export type Menu = {
  /** From the one that pays the most per customer to the fastest one; a single dish when it is enough. */
  dishes: readonly Recipe[];
  valuePerHour: number;
};

export type Kitchen = {
  stoves: number;
  /** Customers per hour. */
  flow: number;
  /** How many times the dish they pay, because of the room. */
  decorFactor?: number;
};

export function bestMenu(recipes: readonly Recipe[], { stoves, flow, decorFactor }: Kitchen): Menu {
  let best: Menu = { dishes: [], valuePerHour: -1 };
  const consider = (dishes: Recipe[], valuePerHour: number) => {
    if (valuePerHour > best.valuePerHour) best = { dishes, valuePerHour };
  };
  for (const main of recipes) {
    const mainRate = servingsPerHour(main);
    consider([main], Math.min(stoves * mainRate, flow) * servingValue(main, decorFactor));
    if (stoves * mainRate >= flow) continue;
    for (const filler of recipes) {
      const fillerRate = servingsPerHour(filler);
      if (stoves * fillerRate <= flow) continue;
      const fillerStoves = (flow - stoves * mainRate) / (fillerRate - mainRate);
      const fillerSales = fillerStoves * fillerRate;
      consider([main, filler], (flow - fillerSales) * servingValue(main, decorFactor) + fillerSales * servingValue(filler, decorFactor));
    }
  }
  return best;
}

/** Everything about the kitchen that matters to choose the next dish. */
export type FoodOutlook = Kitchen & {
  nowMs: number;
  /** Food on the counters (at `nowMs`) and on the stoves (when it gets ready). */
  supply: readonly { atMs: number; servings: number }[];
  /** When each of the OTHER stoves can take a new dish. */
  otherStovesFreeAtMs: readonly number[];
};

/**
 * The dish for one free stove, or null to leave it empty for now. `wanted` are the
 * dishes a mission asks for: they go first, as long as the counters can wait.
 */
export function chooseDish(outlook: FoodOutlook, recipes: readonly Recipe[], wanted: readonly Recipe[] = []): Recipe | null {
  const { dishes } = bestMenu(recipes, outlook);
  if (dishes.length === 0) return null;

  const fastest = maxBy(recipes, servingsPerHour);
  const canWait = (dish: Recipe) => canWaitFor(dish, outlook, fastest);
  const mission = wanted.find(canWait);
  if (mission) return mission;

  const stock = outlook.supply.reduce((sum, { servings }) => sum + servings, 0);
  const needed = dishes.filter((dish) => stock < (outlook.flow * (MAX_STOCK_MS + dish.cookMs)) / HOUR);
  if (needed.length === 0) return null;
  // Food is running out before any of them is ready: the best that still arrives in time.
  const inTime = recipes.filter(canWait);
  return needed.find(canWait) ?? (inTime.length > 0 ? maxBy(inTime, (dish) => servingValue(dish, outlook.decorFactor)) : fastest);
}

/** Whether customers still find food until `dish` is ready, with the other stoves making `fastest` as they free up. */
function canWaitFor(dish: Recipe, { nowMs, flow, supply, otherStovesFreeAtMs }: FoodOutlook, fastest: Recipe): boolean {
  const readyAtMs = nowMs + dish.cookMs;
  const helpFrom = otherStovesFreeAtMs.map((freeAtMs) => Math.max(nowMs, freeAtMs) + fastest.cookMs);
  const helpPerMs = servingsPerHour(fastest) / HOUR;

  const foodBefore = (ms: number) =>
    supply.reduce((sum, { atMs, servings }) => sum + (atMs < ms || atMs <= nowMs ? servings : 0), 0) +
    helpFrom.reduce((sum, startMs) => sum + Math.max(0, ms - startMs) * helpPerMs, 0);
  const eatenBy = (ms: number) => (flow / HOUR) * (ms - nowMs + SAFETY_MS);

  // Between these moments food only changes at a steady pace, so they are where it may run out.
  // Before the first one nothing cooked now could help.
  const firstMs = nowMs + fastest.cookMs;
  const moments = [firstMs, readyAtMs, ...supply.map(({ atMs }) => atMs), ...helpFrom];
  return moments.filter((ms) => ms >= firstMs && ms <= readyAtMs).every((ms) => foodBefore(ms) >= eatenBy(ms));
}

function maxBy<T>(items: readonly T[], score: (item: T) => number): T {
  return items.reduce((best, item) => (score(item) > score(best) ? item : best));
}
