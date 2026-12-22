import type { RecipeKey } from "@/modules/catalog";

export type MissionView = {
  key: string;
  progress: number;
  target: number;
  completed: boolean;
  claimed: boolean;
};

export type ProgressView = {
  xp: number;
  level: number;
  /** Total XP at which the current level was reached. */
  xpForCurrentLevel: number;
  /** Total XP needed for the next level; null at MAX_LEVEL. */
  xpForNextLevel: number | null;
  /** Active missions and completed-but-unclaimed ones, in catalog order. */
  missions: MissionView[];
  /** Recipes served at least once. */
  servedRecipeKeys: RecipeKey[];
};
