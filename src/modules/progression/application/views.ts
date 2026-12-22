import type { ChallengeSize, ChallengeTrack, RecipeKey } from "@/modules/catalog";

export type MissionView = {
  key: string;
  progress: number;
  target: number;
  completed: boolean;
  claimed: boolean;
};

/** A daily challenge, a goal with a deadline or one launched by hand (GDD §7). */
export type ChallengeView = {
  id: string;
  track: ChallengeTrack;
  size: ChallengeSize;
  /** pt-BR, ready to show. */
  title: string;
  description: string;
  progress: number;
  target: number;
  completed: boolean;
  /** ms epoch */
  endsAt: number;
  reward: { coins: number; premium: number };
};

/** The loyalty card (GDD §7). */
export type LoyaltyView = {
  /** All the stamps so far, on every card. */
  stamps: number;
  /** Today's stamp is still to be put. */
  canStamp: boolean;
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
  /** Still doing the missions that teach: no challenges yet. */
  learning: boolean;
  /** Recipes served at least once. */
  servedRecipeKeys: RecipeKey[];
};
