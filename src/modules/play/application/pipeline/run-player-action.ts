import type { CurrentUser } from "@/modules/identity";
import { withTransaction, type Db } from "@/shared/db";
import { answer } from "./answer";
import { buildSnapshot } from "./build-snapshot";
import { createPlayContext, type PlayWork } from "./context";
import { failure } from "./failure";
import { initAndLock } from "./init-and-lock";
import { announceOpenedGifts } from "../neighbors/gift-notices";
import { announceNeighborActions } from "../neighbors/neighbor-notices";
import { openChallenges } from "../effects/open-challenges";
import { recordProgress } from "../effects/record-progress";
import { skipRefused } from "./skip-refused";
import type { ActionResult, GameSnapshot } from "../contracts/snapshot";
import { syncWorld } from "./sync-world";
import { doKitchenStep, type KitchenStep } from "../use-cases/cooking/do-kitchen-step";
import { welcomeStarVisitor } from "../effects/welcome-star-visitor";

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
  await initAndLock(ctx);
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
  return answer(
    "in player action",
    () => withTransaction((tx) => playInTransaction(tx, user, now, work)),
    () => snapshotAfterFailure(user, now),
  );
}

/**
 * Several steps at the stoves in one transaction, for whoever fills or empties the whole kitchen. A refused step is
 * left out and told as the error; the snapshot already has all the others.
 */
export async function runKitchenSteps(user: CurrentUser, now: Date, steps: readonly KitchenStep[]): Promise<ActionResult> {
  try {
    const { result: snapshot, refusal } = await skipRefused(steps, doKitchenStep, (work) =>
      withTransaction((tx) => playInTransaction(tx, user, now, work)),
    );
    return refusal ? { ...failure(refusal, "at the stoves"), snapshot } : { ok: true, snapshot };
  } catch (error) {
    return { ...failure(error, "at the stoves"), snapshot: await snapshotAfterFailure(user, now) };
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
