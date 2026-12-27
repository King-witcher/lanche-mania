import type { CurrentUser } from "@/modules/identity";
import { withTransaction } from "@/shared/db";
import { createPlayContext, type PlayWork } from "../context";
import { ensurePlayerInitialized } from "../ensure-player-initialized";
import { failure } from "../failure";
import type { VisitActionResult } from "../visit-snapshot";
import { AT_NEIGHBOR, readVisit } from "./run-neighbor-action";

/**
 * Something the player does while visiting that does not touch the host's café:
 * starring a neighbor, mailing a letter or a present. Unlike an order or a help, it neither
 * locks that café nor saves a sync there. The visitor's own café is locked but
 * NOT synced: `work` must not depend on their kitchen or hall. What it pays comes out of
 * the wallet the visit shows, without the customers since the last sync, like an order.
 */
export async function actDuringVisit(user: CurrentUser, hostUsername: string, now: Date, work: PlayWork): Promise<VisitActionResult> {
  try {
    await withTransaction(async (tx) => {
      const visitor = createPlayContext(tx, user.id, now);
      await ensurePlayerInitialized(visitor);
      await visitor.cafe.lockCafe(user.id);
      await work(visitor);
    });
  } catch (error) {
    const fresh = await readVisit(user, hostUsername, now);
    return { ...failure(error, AT_NEIGHBOR), snapshot: fresh.snapshot };
  }
  return readVisit(user, hostUsername, now);
}
