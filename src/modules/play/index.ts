import "server-only";
import type { CurrentUser } from "@/modules/identity";
import { withTransaction } from "@/shared/db";
import { systemNow } from "@/shared/kernel";
import { playInTransaction } from "./application/run-player-action";
import { loadVisitSnapshot, type LoadVisitResult } from "./application/neighbors/load-visit";
import type { GameSnapshot } from "./application/snapshot";

/**
 * Server API of the game screen. `play` is the only module that composes
 * the other game modules; player actions live in `./ui/actions.ts`.
 */

/** Initial state for the game page: creates the player's café on first access and syncs it. */
export async function loadGame(user: CurrentUser): Promise<GameSnapshot> {
  const now = systemNow();
  return withTransaction((tx) => playInTransaction(tx, user, now));
}

/**
 * Initial state for a neighbor's café (GDD §12): "own_cafe" when the user
 * opened their own username, "not_found" when no such player has a café.
 * Saves nothing: the host's world is synced inside a rolled-back transaction.
 */
export async function loadVisit(user: CurrentUser, hostUsername: string): Promise<LoadVisitResult> {
  return loadVisitSnapshot(user, hostUsername, systemNow());
}

export { getPresence, postPresence } from "./ui/presence/presence-edge";
export { startBotPlayer } from "./bot-player";
export type { ActionResult, GameSnapshot, NeighborView, PlayerView, SyncSummary } from "./application/snapshot";
export type { LoadVisitResult } from "./application/neighbors/load-visit";
export type { NeighborAllowanceView, VisitActionResult, VisitSnapshot } from "./application/visit-snapshot";
