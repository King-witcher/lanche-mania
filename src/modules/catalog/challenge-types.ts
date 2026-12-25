import type { CharacterKey, Course, RecipeKey, RecipeStyle, StyleLineKey } from "./types";

/**
 * Where a challenge comes from (GDD §7): three `daily` ones, one `timed` goal
 * at a time for a few days, and the `special` ones we launch by hand, with the
 * same dates for everybody.
 */
export type ChallengeTrack = "daily" | "timed" | "special";

/** How much work it asks. The numbers behind each one grow with the player's level. */
export type ChallengeSize = "easy" | "medium" | "hard" | "timed";

/** The challenges of a day never share a theme, so no day is only about volume. */
export type ChallengeTheme = "customers" | "menu" | "care" | "neighborhood" | "decor" | "volume";

/** What one player has to do, with everything filled in. Saved in the database: add types freely, never rename. */
export type ChallengeGoal =
  | { type: "serve_customers"; count: number }
  /** Paid by the customers of the hall. */
  | { type: "earn_coins"; count: number }
  /** Servings eaten in the hall. `customerKey`: who asked for it, only for the text. */
  | { type: "sell_dish"; recipeKey: RecipeKey; count: number; customerKey?: CharacterKey }
  /** Different dishes of one course, at least one serving each. */
  | { type: "sell_different"; course: Course; count: number }
  /** At least one serving of each course. */
  | { type: "sell_every_course"; count: number }
  /** Batches put on a counter. */
  | { type: "cook_dish"; recipeKey: RecipeKey; count: number }
  /** Different dishes put on a counter; quicker ones do not count. */
  | { type: "cook_different"; minCookMs: number; count: number }
  /** Customers served while at least `dishes` different ones are on the counters. */
  | { type: "serve_with_choice"; dishes: number; count: number }
  /** Different days with an order or a help at a neighbor's café. */
  | { type: "visit_neighbors"; count: number }
  /** Servings eaten at neighbors' cafés. */
  | { type: "eat_at_neighbors"; count: number }
  /** Different pieces of furniture of one line, in the room or in the chest: it never asks anybody to redo the room. */
  | { type: "line_pieces"; line: StyleLineKey; count: number }
  /** Furniture, floor, wall or door. */
  | { type: "buy_item"; itemKey: string; count: number };

/** What a challenge is about. What it leaves out (which dish, how many) is drawn for each player. */
export type ChallengeAsk =
  | { type: Exclude<ChallengeGoal["type"], "sell_dish" | "sell_different" | "cook_dish" | "line_pieces" | "buy_item"> }
  /** `favorite`: a customer asks for a dish they love. */
  | { type: "sell_dish"; recipeKey?: RecipeKey; favorite?: boolean }
  | { type: "sell_different"; course: Course }
  | { type: "cook_dish"; recipeKey?: RecipeKey; style?: RecipeStyle }
  | { type: "line_pieces"; line?: StyleLineKey }
  | { type: "buy_item"; itemKey?: string };

/**
 * `title` and `description` may use {customer}, {dish}, {dishes}, {line}, {item}, {count}
 * and {times} ("1 vez", "2 vezes"), filled in from the goal.
 */
type ChallengeText = { title: string; description: string };

export type ChallengeTemplate = ChallengeText & {
  key: string;
  theme: ChallengeTheme;
  ask: ChallengeAsk;
  sizes: readonly ChallengeSize[];
  /** How long a `timed` one lasts. */
  days?: number;
};

/** Launched by hand: a new entry in content/special-challenges.ts. */
export type SpecialChallenge = ChallengeText & {
  key: string;
  ask: ChallengeAsk;
  size: ChallengeSize;
  /** Multiplies the amounts of the size, to fit how long it lasts (not how many different dishes). Default 1. */
  effort?: number;
  reward: ChallengeReward;
  /** ISO dates with the offset of Brasília: "2027-06-24T04:00-03:00". */
  startsAt: string;
  endsAt: string;
};

/** No XP: it sets the pace of the levels. */
export type ChallengeReward = { coinsPerLevel: number; premium: number };

/** How much each kind of goal asks for at a given size. */
export type ChallengeEffort = {
  /** Hours of a full hall: customers, coins and servings come from here. */
  hallHours: number;
  /** The longest a dish it asks for may take: there has to be time to serve it before the deadline. */
  maxCookHours: number;
  /** Hours of stove a single dish may take, and at most how many batches of it. */
  stoveHours: number;
  batches: number;
  differentDishes: number;
  neighborDays: number;
  neighborServings: number;
  reward: ChallengeReward;
};
