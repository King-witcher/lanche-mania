/**
 * Contract between the play server and the visit screen (a neighbor's café,
 * GDD §12). Serializable: timestamps are ms epoch numbers. Changes must stay
 * backwards compatible, like snapshot.ts.
 */
import type { CafeView } from "@/modules/cafe/client";
import type { DiningView } from "@/modules/dining/client";
import type { WalletView } from "@/modules/economy/client";
import type { KitchenView } from "@/modules/kitchen/client";
import type { LevelProgressView } from "@/modules/progression/client";
import type { AllowanceView, KeepsakeView, Mess, SentGift } from "@/modules/social/client";
import type { NeighborView, PlayerView, SyncSummary } from "./snapshot";

export type { NeighborView };

/** The visitor's limits at this host (the social module's view). */
export type NeighborAllowanceView = AllowanceView;

export type VisitSnapshot = {
  /** Server clock when the snapshot was built. */
  serverNow: number;
  /** The player who is visiting (the logged-in user). */
  visitor: { player: PlayerView; level: number; wallet: WalletView; sentGifts: SentGift[] };
  /** Owner of the café being shown. */
  host: NeighborView;
  hostProgress: LevelProgressView;
  cafe: CafeView;
  kitchen: KitchenView;
  dining: DiningView & { customersPerHour: number };
  /**
   * Host's customers since the host's last saved sync. A plain read never
   * saves it (orders and helps do), so repeated reads report overlapping
   * intervals: the screen animates the growth of `dining.customersServedTotal`.
   */
  lastSync: SyncSummary;
  allowance: NeighborAllowanceView;
  /** What there is to clean on the floor and tables, whoever is looking. */
  messes: Mess[];
  /** Who gave the host each keepsake. */
  keepsakes: KeepsakeView[];
  /** Everyone else, for hopping to another neighbor. */
  neighbors: NeighborView[];
  /** pt-BR texts produced by the action (what the visitor got). */
  notices: string[];
};

export type VisitActionResult =
  | { ok: true; snapshot: VisitSnapshot }
  | { ok: false; code: string; error: string; snapshot?: VisitSnapshot };
