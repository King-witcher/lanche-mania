/**
 * Catalog = static, versioned game content (recipes, furniture, levels,
 * missions...). It is plain data: no I/O, safe on server and client.
 *
 * Keys are stable identifiers stored in the database. Never rename or
 * remove a key that may already be persisted; deprecate it instead.
 */

export type Currency = "coins" | "premium";

export type Price = { currency: Currency; amount: number };

// ---------------------------------------------------------------- recipes

export type RecipeKey = string;

export type Recipe = {
  key: RecipeKey;
  name: string;
  unlockLevel: number;
  /** Paid in coins when the player chooses the recipe at a stove. */
  cost: number;
  /** Quick click steps the player performs before cooking starts (1..4). */
  prepSteps: string[];
  /** Real time the dish stays on the stove after the last prep step. */
  cookMs: number;
  /** How long the dish waits on the stove once ready before it spoils. */
  freshMs: number;
  /** Portions placed on the counter when the dish is served. */
  servings: number;
  /** Coins a customer pays for one serving. */
  pricePerServing: number;
  /** XP granted when the dish is moved from the stove to a counter. */
  xp: number;
  visual: { color: number };
};

// -------------------------------------------------------------- furniture

export type FurnitureKind = "stove" | "counter" | "table" | "chair" | "decor";

export type FurnitureKey = string;

export type Furniture = {
  key: FurnitureKey;
  name: string;
  kind: FurnitureKind;
  unlockLevel: number;
  price: Price;
  /** Footprint in tiles at rotation 0. Rotations 90/270 swap width/depth. */
  size: { width: number; depth: number };
  /** Adds to the café attractiveness (see GDD "Reputação"). */
  decorScore: number;
  /**
   * Placeholder visual. `sprite` will point to a real asset later; until
   * then the scene draws a box with this color and height (in px).
   */
  visual: { color: number; height: number; sprite?: string };
};

export type Rotation = 0 | 90 | 180 | 270;

// ------------------------------------------------------- floors and walls

export type SurfaceKind = "floor" | "wall";

export type Surface = {
  key: string;
  name: string;
  kind: SurfaceKind;
  unlockLevel: number;
  price: Price;
  visual: { color: number; accent: number };
};

// ------------------------------------------------------------ progression

export type LevelReward = { coins: number; premium: number };

export type Expansion = {
  /** 0 is the starting size. */
  tier: number;
  /** Square café: size x size tiles. */
  size: number;
  unlockLevel: number;
  price: Price;
};

// --------------------------------------------------------------- missions

export type MissionGoal =
  | { type: "cook_recipe"; recipeKey?: RecipeKey; count: number }
  | { type: "serve_customers"; count: number }
  | { type: "buy_furniture"; kind?: FurnitureKind; count: number }
  | { type: "place_decor"; count: number }
  | { type: "reach_level"; level: number }
  | { type: "expand_cafe"; tier: number }
  | { type: "hire_waiter"; count: number };

export type Mission = {
  key: string;
  title: string;
  description: string;
  goal: MissionGoal;
  reward: { coins: number; premium: number; xp: number };
  /** Mission that must be claimed before this one becomes active. */
  requires?: string;
};
