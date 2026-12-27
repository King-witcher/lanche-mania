import type { ChallengeSize, ChallengeTrack, LevelReward, RecipeKey } from "@/modules/catalog";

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

/** The daily scratch card (GDD §7). */
export type LoyaltyView = {
  /** The stamps that count: every finished card and the one in progress. */
  stamps: number;
  /** Today's place is still to be scratched. */
  canStamp: boolean;
  /** More missed days than the days off sent the card back to its first place, and it was not scratched again yet. */
  restarted: boolean;
  /** What each place already scratched on the card in sight paid. */
  cardRewards: LevelReward[];
};

/** Double XP for the next servings sold (GDD §7). */
export type XpBoostView = {
  /** 0 when it is not on. */
  servingsLeft: number;
  /** The next one is only for tomorrow. */
  boughtToday: boolean;
};

export type LevelProgressView = {
  xp: number;
  level: number;
  /** Total XP at which the current level was reached. */
  xpForCurrentLevel: number;
  /** Total XP needed for the next level. */
  xpForNextLevel: number;
};

export type ProgressView = LevelProgressView & {
  /** Active missions and completed-but-unclaimed ones, in catalog order. */
  missions: MissionView[];
  /** Still doing the missions that teach: no challenges yet. */
  learning: boolean;
  /** Recipes served at least once. */
  servedRecipeKeys: RecipeKey[];
};
