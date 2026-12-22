import type { CurrentUser } from "@/modules/identity";
import { withTransaction, type Db } from "@/shared/db";
import { isDomainError } from "@/shared/kernel";
import { buildSnapshot } from "./build-snapshot";
import { createPlayContext, type PlayWork } from "./context";
import { ensurePlayerInitialized } from "./ensure-player-initialized";
import { messageFor, PlayError } from "./messages";
import { announceNeighborActions } from "./neighbors/neighbor-notices";
import { recordProgress } from "./record-progress";
import type { ActionResult, GameSnapshot } from "./snapshot";
import { syncWorld } from "./sync-world";

const noAction: PlayWork = async () => {};

/**
 * The action pipeline inside an open transaction:
 * init (idempotent) → lock the café → sync the world → work → neighbors' notices → snapshot.
 * Exported separately so it can run in any transaction (e.g. a test one).
 */
export async function playInTransaction(
  tx: Db,
  user: CurrentUser,
  now: Date,
  work: PlayWork = noAction,
): Promise<GameSnapshot> {
  const ctx = createPlayContext(tx, user.id, now);
  await ensurePlayerInitialized(ctx);
  await ctx.cafe.lockCafe(ctx.playerId);
  const lastSync = await syncWorld(ctx);
  // A mission may have opened, or changed in the catalog, since the last event.
  await recordProgress(ctx);
  await work(ctx);
  // Marks them seen: committed with the action, rolled back with it.
  await announceNeighborActions(ctx);
  return buildSnapshot(ctx, user, lastSync);
}

/**
 * Runs one player action in its own transaction. A broken rule rolls the
 * whole action back and comes back as a pt-BR error plus a fresh snapshot,
 * so the screen can resync with the truth.
 */
export async function runPlayerAction(
  user: CurrentUser,
  now: Date,
  work: PlayWork,
): Promise<ActionResult> {
  try {
    const snapshot = await withTransaction((tx) => playInTransaction(tx, user, now, work));
    return { ok: true, snapshot };
  } catch (error) {
    const code = isDomainError(error) ? error.code : PlayError.unexpected;
    if (!isDomainError(error)) console.error("[play] unexpected error in player action", error);
    return { ok: false, code, error: messageFor(code), snapshot: await snapshotAfterFailure(user, now) };
  }
}

/** Same pipeline without the action. Never throws: a missing snapshot is acceptable. */
async function snapshotAfterFailure(user: CurrentUser, now: Date): Promise<GameSnapshot | undefined> {
  try {
    return await withTransaction((tx) => playInTransaction(tx, user, now));
  } catch (error) {
    console.error("[play] could not rebuild the snapshot after a failed action", error);
    return undefined;
  }
}
