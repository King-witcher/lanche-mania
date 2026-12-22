import type { CurrentUser } from "@/modules/identity";
import { SocialError } from "@/modules/social";
import { withRollback, withTransaction, type Db } from "@/shared/db";
import { ensure, isDomainError } from "@/shared/kernel";
import { createPlayContext } from "../context";
import { ensurePlayerInitialized } from "../ensure-player-initialized";
import { messageFor, PlayError } from "../messages";
import { syncWorld } from "../sync-world";
import type { VisitActionResult, VisitSnapshot } from "../visit-snapshot";
import { buildVisitSnapshot } from "./build-visit-snapshot";
import type { NeighborWork } from "./neighbor-context";

export type { NeighborWork } from "./neighbor-context";

const noAction: NeighborWork = async () => {};

/**
 * The visit pipeline inside an open transaction:
 * find host → init visitor → lock cafés → sync the host → work → snapshot.
 *
 * An action locks BOTH cafés, always in player-id order, so two neighbors
 * acting at each other's café cannot deadlock. A plain read (`work` omitted,
 * always rolled back) locks only the host, whose rows the sync writes: the
 * 15 s visit polling never blocks the visitor's own game in another tab.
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
  work?: NeighborWork,
): Promise<VisitSnapshot> {
  const visitor = createPlayContext(tx, user.id, now);
  const hostUser = await visitor.identity.findUserByUsername(hostUsername);
  ensure(hostUser, SocialError.neighborNotFound);
  ensure(hostUser.id !== user.id, SocialError.ownCafe);

  const host = createPlayContext(tx, hostUser.id, now);
  const [hostProgress] = await host.progression.listLevels([hostUser.id]);
  ensure(hostProgress, SocialError.neighborNotFound); // never opened the game: no café yet

  // Runs before the locks: it only inserts missing rows (see ensurePlayerInitialized).
  await ensurePlayerInitialized(visitor);
  const toLock = work ? [visitor, host].sort((a, b) => (a.playerId < b.playerId ? -1 : 1)) : [host];
  for (const ctx of toLock) await ctx.cafe.lockCafe(ctx.playerId);
  // Read before the sync touches it: being looked at does not make the host "who played last" (city lots).
  const [hostActivity] = await host.dining.listLastActive([host.playerId]);
  const hostSync = await syncWorld(host);

  const neighborCtx = { visitor, host, hostUser };
  await (work ?? noAction)(neighborCtx);
  return buildVisitSnapshot(neighborCtx, user, hostSync, hostActivity);
}

/** Fresh view of the host's café. Saves nothing: the transaction is rolled back. */
export async function readVisit(user: CurrentUser, hostUsername: string, now: Date): Promise<VisitActionResult> {
  try {
    return { ok: true, snapshot: await withRollback((tx) => visitInTransaction(tx, user, hostUsername, now)) };
  } catch (error) {
    return failure(error);
  }
}

/** Runs one visitor action in its own transaction (errors → pt-BR + a fresh snapshot). */
export async function runNeighborAction(
  user: CurrentUser,
  hostUsername: string,
  now: Date,
  work: NeighborWork,
): Promise<VisitActionResult> {
  try {
    const snapshot = await withTransaction((tx) => visitInTransaction(tx, user, hostUsername, now, work));
    return { ok: true, snapshot };
  } catch (error) {
    const result = failure(error);
    const fresh = await readVisit(user, hostUsername, now);
    return fresh.ok ? { ...result, snapshot: fresh.snapshot } : result;
  }
}

/** Same translation as runPlayerAction: DomainError → pt-BR, anything else is logged. */
export function failure(error: unknown): { ok: false; code: string; error: string } {
  const code = isDomainError(error) ? error.code : PlayError.unexpected;
  if (!isDomainError(error)) console.error("[play] unexpected error at a neighbor's café", error);
  return { ok: false, code, error: messageFor(code) };
}
