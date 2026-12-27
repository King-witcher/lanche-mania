import type { CurrentUser } from "@/modules/identity";
import { withTransaction } from "@/shared/db";
import { answer } from "../pipeline/answer";
import { createPlayContext, type PlayWork } from "../pipeline/context";
import { initAndLock } from "../pipeline/init-and-lock";
import type { VisitActionResult } from "../contracts/visit-snapshot";
import { lookAtCafe } from "./look-at-cafe";
import { AT_NEIGHBOR, freshVisit } from "./run-neighbor-action";

/**
 * Something the player does while visiting that does not touch the host's café:
 * starring a neighbor, mailing a letter or a present. Unlike an order or a help, it neither
 * locks that café nor saves a sync there. The visitor's own café is locked but
 * NOT synced: `work` must not depend on their kitchen or hall. What it pays comes out of
 * the wallet the visit shows, without the customers since the last sync, like an order.
 */
export async function actDuringVisit(user: CurrentUser, hostUsername: string, now: Date, work: PlayWork): Promise<VisitActionResult> {
  const act = async () => {
    await withTransaction(async (tx) => {
      const visitor = createPlayContext(tx, user.id, now);
      await initAndLock(visitor);
      await work(visitor);
    });
    return lookAtCafe(user, hostUsername, now);
  };
  return answer(AT_NEIGHBOR, act, freshVisit(user, hostUsername, now));
}
