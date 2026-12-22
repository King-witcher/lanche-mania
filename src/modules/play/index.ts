import "server-only";
import type { CurrentUser } from "@/modules/identity";
import { withTransaction } from "@/shared/db";
import { systemNow } from "@/shared/kernel";
import { playInTransaction } from "./application/run-player-action";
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

export type { ActionResult, GameSnapshot, PlayerView, SyncSummary } from "./application/snapshot";
