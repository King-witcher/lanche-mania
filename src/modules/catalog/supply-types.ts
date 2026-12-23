import type { Course, Price, RecipeKey } from "./types";

type SupplyBase = {
  /** Saved in the player's pantry: never rename. */
  key: string;
  name: string;
  unlockLevel: number;
  price: Price;
  /** Under /public, 192 px. */
  visual: { sprite: string };
};

/** A jar the player puts on a dish of its course, on a counter: each serving pays a few more coins (GDD §4). */
export type Seasoning = SupplyBase & {
  kind: "seasoning";
  course: Extract<Course, "savory" | "sweet">;
  /** Coins added to the price of each serving. */
  bonusPerServing: number;
  /** Servings one jar seasons. */
  servings: number;
  /** The dishes it goes best with: `PAIR_BONUS` more on each serving. */
  pairsWith: readonly RecipeKey[];
};

/** Takes time off a dish that is cooking (GDD §4). */
export type Potion = SupplyBase & { kind: "potion"; savesMs: number };

/** What is bought to be used up in the kitchen. */
export type Supply = Seasoning | Potion;

export type SupplyKind = Supply["kind"];
