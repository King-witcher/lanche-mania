import {
  CHALLENGE_EFFORT,
  CUSTOMERS,
  expectedCustomersPerHour,
  FURNITURE,
  LONG_DISH_MS,
  LUXURY_COINS_PER_LEVEL,
  neighborAppetite,
  PIECES_OF_A_LINE,
  RECIPES,
  STYLE_LINES,
  SURFACES,
  type ChallengeAsk,
  type ChallengeEffort,
  type ChallengeGoal,
  type ChallengeSize,
  type Course,
  type Recipe,
} from "@/modules/catalog";
import { HOUR } from "@/shared/kernel";
import { piecesOfLine } from "./challenge-progress";

/** What the draw needs to know about the player, to never ask for the impossible. */
export type ChallengePlayer = {
  level: number;
  hasNeighbors: boolean;
  /** Everything ever bought and kept: room, chest, floors, walls and doors. */
  ownedKeys: readonly string[];
};

/** Of the servings a full hall eats, how many can be of one dish: it shares the counters with others. */
const SHARE_OF_ONE_DISH = 0.4;
/** Keeping several dishes on the counters is harder than serving the same customers with any menu. */
const SHARE_WITH_CHOICE = 0.5;
/** How many dishes each size asks for: from one more than the starting counters hold, and never as many as 5 stars take. */
const DISHES_TO_CHOOSE: Record<ChallengeSize, number> = { easy: 3, medium: 4, hard: 5, timed: 6 };
/** Past the easy ones, a dish that pays much less than the usual would cost the player money. */
const MIN_SHARE_OF_USUAL_PRICE = 0.5;
const MIN_SHARE_OF_STOVE_HOURS = 0.25;
/** What a `timed` effort of 1 takes, about. */
const TIMED_DAYS = 5;
const COURSES: readonly Course[] = ["savory", "drink", "sweet"];

/**
 * Every goal this request can become for the player; none when it does not suit
 * them (dish still locked, nobody to visit, luxury they already have). The
 * amounts follow the level (GDD §7). `scale` multiplies them.
 */
export function goalsFor(ask: ChallengeAsk, size: ChallengeSize, player: ChallengePlayer, scale = 1): ChallengeGoal[] {
  const effort = scaled(CHALLENGE_EFFORT[size], scale);
  const { level } = player;
  const customers = expectedCustomersPerHour(level) * effort.hallHours;
  const unlocked = RECIPES.filter((recipe) => recipe.unlockLevel <= level);
  const usualPrice = unlocked.reduce((sum, recipe) => sum + recipe.pricePerServing, 0) / unlocked.length;
  const inTime = unlocked.filter((recipe) => recipe.cookMs <= effort.maxCookHours * HOUR);

  switch (ask.type) {
    case "serve_customers":
      return [{ type: ask.type, count: roundNicely(customers) }];
    case "serve_with_choice":
      return [{ type: ask.type, dishes: DISHES_TO_CHOOSE[size], count: roundNicely(customers * SHARE_WITH_CHOICE) }];
    case "earn_coins":
      return [{ type: ask.type, count: roundNicely(customers * usualPrice) }];

    case "sell_dish": {
      const wanted = customers * SHARE_OF_ONE_DISH;
      const dishes = (ask.recipeKey ? unlocked : inTime).flatMap((recipe) => {
        if (ask.recipeKey) return recipe.key === ask.recipeKey ? [{ recipe, count: roundNicely(wanted) }] : [];
        if (size !== "easy" && recipe.pricePerServing < usualPrice * MIN_SHARE_OF_USUAL_PRICE) return [];
        const possible = batchesOf(recipe, effort) * recipe.servings;
        // A dish that yields too little would turn a big challenge into a small one.
        return possible >= wanted / 2 ? [{ recipe, count: roundNicely(Math.min(wanted, possible)) }] : [];
      });
      return dishes.flatMap(({ recipe: { key: recipeKey }, count }): ChallengeGoal[] => {
        if (!ask.favorite) return [{ type: ask.type, recipeKey, count }];
        const fans = CUSTOMERS.filter((customer) => customer.favorites.includes(recipeKey));
        return fans.map(({ key: customerKey }) => ({ type: ask.type, recipeKey, count, customerKey }));
      });
    }

    case "cook_dish":
      if (ask.recipeKey) {
        const { recipeKey } = ask;
        return unlocked.some(({ key }) => key === recipeKey) ? [{ type: ask.type, recipeKey, count: effort.batches }] : [];
      }
      return inTime.flatMap((recipe): ChallengeGoal[] => {
        if (ask.style && recipe.style !== ask.style) return [];
        const count = batchesOf(recipe, effort);
        // Past the easy ones, neither a couple of batches nor minutes of stove are worth the reward.
        const isWork = size === "easy" || count * recipe.cookMs >= effort.stoveHours * HOUR * MIN_SHARE_OF_STOVE_HOURS;
        return isWork && count >= effort.batches / 2 ? [{ type: ask.type, recipeKey: recipe.key, count }] : [];
      });

    case "cook_different":
      return enoughDishes(inTime.filter((recipe) => recipe.cookMs >= LONG_DISH_MS), effort)
        ? [{ type: ask.type, minCookMs: LONG_DISH_MS, count: effort.differentDishes }]
        : [];
    case "sell_different": {
      const { course } = ask;
      const ofCourse = inTime.filter((recipe) => recipe.course === course);
      return enoughDishes(ofCourse, effort) ? [{ type: ask.type, course, count: effort.differentDishes }] : [];
    }
    case "sell_every_course": {
      const possible = COURSES.every((course) => inTime.some((recipe) => recipe.course === course));
      return possible ? [{ type: ask.type, count: COURSES.length }] : [];
    }

    case "visit_neighbors":
      return player.hasNeighbors ? [{ type: ask.type, count: effort.neighborDays }] : [];
    case "eat_at_neighbors": {
      // One full appetite a day, though it comes back several times: whoever plays once a day also gets there.
      const days = size === "timed" ? TIMED_DAYS * scale : 1;
      const count = Math.min(effort.neighborServings, Math.floor(neighborAppetite(level) * days));
      return player.hasNeighbors ? [{ type: ask.type, count }] : [];
    }

    case "line_pieces": {
      const { total, missing } = PIECES_OF_A_LINE;
      return STYLE_LINES.flatMap(({ key: line }): ChallengeGoal[] => {
        if (ask.line && ask.line !== line) return [];
        const available = FURNITURE.filter((f) => f.line === line && f.unlockLevel <= level).length;
        // Owned and not only in the room: emptying the chest is not a challenge.
        const owned = piecesOfLine(line, player.ownedKeys);
        return available >= total && owned <= total - missing ? [{ type: ask.type, line, count: total }] : [];
      });
    }

    case "buy_item": {
      const { min, max } = LUXURY_COINS_PER_LEVEL;
      return [...FURNITURE, ...SURFACES]
        .filter(({ key, unlockLevel }) => unlockLevel <= level && !player.ownedKeys.includes(key))
        .filter(({ key, price }) =>
          ask.itemKey
            ? key === ask.itemKey
            : price.currency === "coins" && price.amount >= min * level && price.amount <= max * level,
        )
        .map(({ key }) => ({ type: ask.type, itemKey: key, count: 1 }));
    }
  }
}

/** How many different dishes stays the same: the menu does not grow with the deadline. */
function scaled(effort: ChallengeEffort, scale: number): ChallengeEffort {
  const times = (amount: number) => Math.max(1, Math.round(amount * scale));
  return {
    ...effort,
    hallHours: effort.hallHours * scale,
    stoveHours: effort.stoveHours * scale,
    batches: times(effort.batches),
    neighborDays: times(effort.neighborDays),
    neighborServings: times(effort.neighborServings),
  };
}

/** Batches of a dish that fit in the effort: long ones, fewer times. 0 when not even one does. */
function batchesOf({ cookMs }: Recipe, { batches, stoveHours }: ChallengeEffort): number {
  return Math.min(batches, Math.floor((stoveHours * HOUR) / cookMs));
}

/** One to spare, so there is something to choose. */
function enoughDishes(recipes: readonly Recipe[], { differentDishes }: ChallengeEffort): boolean {
  return recipes.length > differentDishes;
}

/** 137 → 140, 1.372 → 1.350: easy to remember, close to what it was. */
function roundNicely(amount: number): number {
  const step = amount < 100 ? 5 : amount < 500 ? 10 : amount < 5_000 ? 50 : amount < 50_000 ? 500 : 1_000;
  return Math.max(step, Math.round(amount / step) * step);
}
