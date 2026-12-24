/**
 * Contract between the play server (actions) and the game screen.
 * Everything here is serializable: timestamps are ms epoch numbers.
 */
import type { CafeView } from "@/modules/cafe/client";
import type { CharacterKey } from "@/modules/catalog";
import type { ClosingReason, DiningView } from "@/modules/dining/client";
import type { WalletView } from "@/modules/economy/client";
import type { KitchenView, Pantry } from "@/modules/kitchen/client";
import type { ChallengeView, LoyaltyView, ProgressView, XpBoostView } from "@/modules/progression/client";
import type { LetterView } from "@/modules/social/client";

export type PlayerView = {
  id: string;
  username: string;
  displayName: string;
  /** Character (catalog) who stands for the player. */
  avatarKey: string;
  /** null: never named. `cafeTitle` says what to call it. */
  cafeName: string | null;
};

/** Another player or a resident, as listed in the neighbors panel (GDD §12). Only players whose café exists. */
export type NeighborView = PlayerView & {
  level: number;
  /** Starred by the player looking at the list. */
  favorite: boolean;
  /** Lot of their café in the city around the player's (0 is the closest); null when they did not get one. Residents have lots of their own, after the ones of the players. */
  cityLot: number | null;
  /** Nobody plays there: the café is part of the game, only for looking at. Their id is no uuid. */
  isResident: boolean;
};

/** Servings of one dish sold to the hall's customers. A dish that a seasoning or the double XP covered only in part, or that charmed only some customers, comes as more than one. */
export type SaleSummary = {
  recipeKey: string;
  servings: number;
  pricePerServing: number;
  xpPerServing: number;
  /** These customers fell in love with the room: price and XP are already doubled. */
};

/** What happened in the dining room since the previous sync, for the scene to act out. */
export type SyncSummary = {
  customersServed: number;
  customersMissed: number;
  /** Found no food, but left no bad review: the player is still learning (GDD §6). */
  customersForgiven: number;
  coinsEarned: number;
  xpEarned: number;
  /** How many stars the player sees the rating move over the simulated interval. */
  starsChange: number;
  /** The café closed by itself during the interval. */
  closedBecause: ClosingReason | null;
  /** One of the served customers came because of the 5 stars, and leaves these Diamonds (GDD §6). */
  starVisitor: { characterKey: CharacterKey; premium: number } | null;
  /** What the served customers ate: the servings add up to `customersServed`, `coinsEarned` and `xpEarned`. */
  sales: SaleSummary[];
};

export type GameSnapshot = {
  /** Server clock when the snapshot was built; the client derives a clock offset from it. */
  serverNow: number;
  player: PlayerView;
  wallet: WalletView;
  progress: ProgressView;
  challenges: ChallengeView[];
  loyalty: LoyaltyView;
  xpBoost: XpBoostView;
  cafe: CafeView;
  kitchen: KitchenView;
  /** What was bought and not used yet, by supply key: servings each seasoning still covers, units of each potion. */
  pantry: Pantry;
  dining: DiningView & { customersPerHour: number };
  lastSync: SyncSummary;
  /**
   * Completed missions and challenges produced by the action, plus what
   * neighbors did here since the player last looked, for celebration toasts.
   */
  notices: string[];
  /** Every other player with a café and, after them, the residents, for the neighbors panel. */
  neighbors: NeighborView[];
  /** The player's mailbox: unread letters first, then the newest. */
  letters: LetterView[];
};

export type ActionResult =
  | { ok: true; snapshot: GameSnapshot }
  | { ok: false; code: string; error: string; snapshot?: GameSnapshot };
