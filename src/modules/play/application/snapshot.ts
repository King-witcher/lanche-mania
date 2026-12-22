/**
 * Contract between the play server (actions) and the game screen.
 * Everything here is serializable: timestamps are ms epoch numbers.
 */
import type { CafeView } from "@/modules/cafe/client";
import type { DiningView } from "@/modules/dining/client";
import type { WalletView } from "@/modules/economy/client";
import type { KitchenView } from "@/modules/kitchen/client";
import type { ProgressView } from "@/modules/progression/client";

export type PlayerView = { id: string; username: string; displayName: string };

/** What happened in the dining room since the previous sync (for toasts). */
export type SyncSummary = { customersServed: number; customersMissed: number; coinsEarned: number };

export type GameSnapshot = {
  /** Server clock when the snapshot was built; the client derives a clock offset from it. */
  serverNow: number;
  player: PlayerView;
  wallet: WalletView;
  progress: ProgressView;
  cafe: CafeView;
  kitchen: KitchenView;
  dining: DiningView & { customersPerHour: number };
  lastSync: SyncSummary;
  /** Level-ups and completed missions produced by the action, for celebration toasts. */
  notices: string[];
};

export type ActionResult =
  | { ok: true; snapshot: GameSnapshot }
  | { ok: false; code: string; error: string; snapshot?: GameSnapshot };
