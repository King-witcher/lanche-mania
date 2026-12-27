import type { CurrentUser } from "@/modules/identity";
import { withTransaction, type Db } from "@/shared/db";
import { answer } from "../pipeline/answer";
import { cafeViewOf } from "../lookups/cafe-view";
import { createPlayContext, type PlayContext } from "../pipeline/context";
import { initAndLock } from "../pipeline/init-and-lock";
import type { SyncSummary } from "../contracts/snapshot";
import { syncWorld, type WorldView } from "../pipeline/sync-world";
import type { VisitActionResult, VisitSnapshot } from "../contracts/visit-snapshot";
import { buildVisitSnapshot } from "./build-visit-snapshot";
import { findHost } from "./find-host";
import { lookAtCafe } from "./look-at-cafe";
import type { NeighborWork } from "./neighbor-context";

export type { NeighborWork } from "./neighbor-context";

/** Where an unexpected error happened, for the log. */
export const AT_NEIGHBOR = "at a neighbor's café";

/**
 * The pipeline of a visitor's action inside an open transaction:
 * find host → init visitor → lock both cafés → sync the host → work → snapshot.
 * Who only looks goes through `lookAtCafe`, which writes and locks nothing.
 *
 * The host's hall must be simulated up to `now` before anything touches its
 * counters, or the next simulation would replay the past without the
 * servings the visitor ate. The visitor's own hall is not synced: nothing
 * here affects it, and leaving it alone keeps the visitor's "while you were
 * away" summary for when they go home.
 */
export async function visitInTransaction(
  tx: Db,
  user: CurrentUser,
  hostUsername: string,
  now: Date,
  work: NeighborWork,
): Promise<VisitSnapshot> {
  const visitor = createPlayContext(tx, user.id, now);
  // Nobody plays the residents, so none is found. Eating there is `orderAtResident`.
  const hostUser = await findHost(visitor, hostUsername);
  const host = createPlayContext(tx, hostUser.id, now);
  await initAndLock(visitor, host);
  // Read before the sync touches it: being visited does not make the host "who played last" (city lots).
  const [hostActivity] = await host.dining.listLastActive([host.playerId]);
  const hostSync = await syncWorld(host);

  await work({ visitor, host, hostUser });
  return buildVisitSnapshot({ visitor, host }, user, await worldAfter(host, hostSync), hostActivity);
}

/** The host's café as the action left it. The modules remember most of it. */
async function worldAfter(host: PlayContext, lastSync: SyncSummary): Promise<WorldView> {
  const [cafe, kitchen, dining, progress] = await Promise.all([
    cafeViewOf(host),
    host.kitchen.getKitchenView(host.playerId),
    host.dining.getDiningView(host.playerId),
    host.progression.getLevelProgress(host.playerId),
  ]);
  return { cafe, kitchen, dining, progress, lastSync };
}

/** Fresh view of a neighbor's café. Saves nothing. */
export async function readVisit(user: CurrentUser, hostUsername: string, now: Date): Promise<VisitActionResult> {
  return answer(AT_NEIGHBOR, () => lookAtCafe(user, hostUsername, now));
}

/** What `answer` shows after a failed action; undefined when not even that can be read. */
export const freshVisit = (user: CurrentUser, hostUsername: string, now: Date) => async () =>
  (await readVisit(user, hostUsername, now)).snapshot;

/** Runs one visitor action in its own transaction (errors → pt-BR + a fresh snapshot). */
export async function runNeighborAction(
  user: CurrentUser,
  hostUsername: string,
  now: Date,
  work: NeighborWork,
): Promise<VisitActionResult> {
  return answer(
    AT_NEIGHBOR,
    () => withTransaction((tx) => visitInTransaction(tx, user, hostUsername, now, work)),
    freshVisit(user, hostUsername, now),
  );
}
