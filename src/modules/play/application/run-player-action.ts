import type { CurrentUser } from "@/modules/identity";
import { withTransaction, type Db } from "@/shared/db";
import { buildSnapshot } from "./build-snapshot";
import { createPlayContext, type PlayWork } from "./context";
import { ensurePlayerInitialized } from "./ensure-player-initialized";
import { failure } from "./failure";
import { announceOpenedGifts } from "./neighbors/gift-notices";
import { announceNeighborActions } from "./neighbors/neighbor-notices";
import { openChallenges } from "./open-challenges";
import { recordProgress } from "./record-progress";
import type { ActionResult, GameSnapshot } from "./snapshot";
import { syncWorld } from "./sync-world";
import { welcomeStarVisitor } from "./welcome-star-visitor";

const noAction: PlayWork = async () => {};

/**
 * The action pipeline inside an open transaction:
 * init (idempotent) → lock the café → sync the world → the visitor of the high rating → missions and challenges → work → neighbors' notices → snapshot.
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
  const lastSync = await welcomeStarVisitor(ctx, await syncWorld(ctx));
  // A mission may have opened, or changed in the catalog, since the last event.
  await recordProgress(ctx);
  await openChallenges(ctx);
  await work(ctx);
  // The action may have finished the last lesson.
  await openChallenges(ctx);
  // Marks them seen: committed with the action, rolled back with it.
  await Promise.all([announceNeighborActions(ctx), announceOpenedGifts(ctx)]);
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
    return { ...failure(error, "in player action"), snapshot: await snapshotAfterFailure(user, now) };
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
