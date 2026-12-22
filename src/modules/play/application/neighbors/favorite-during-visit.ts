import type { CurrentUser } from "@/modules/identity";
import { withTransaction } from "@/shared/db";
import { createPlayContext } from "../context";
import { ensurePlayerInitialized } from "../ensure-player-initialized";
import { setFavoriteNeighbor, type SetFavoriteNeighborArgs } from "../use-cases/set-favorite-neighbor";
import type { VisitActionResult } from "../visit-snapshot";
import { failure } from "../failure";
import { AT_NEIGHBOR, readVisit } from "./run-neighbor-action";

/**
 * Stars a neighbor while visiting. It concerns only the visitor, so unlike an
 * order or a help it leaves the host's café alone: no lock and no saved sync there.
 */
export async function favoriteDuringVisit(
  user: CurrentUser,
  hostUsername: string,
  now: Date,
  args: SetFavoriteNeighborArgs,
): Promise<VisitActionResult> {
  try {
    await withTransaction(async (tx) => {
      const visitor = createPlayContext(tx, user.id, now);
      await ensurePlayerInitialized(visitor);
      await visitor.cafe.lockCafe(user.id);
      await setFavoriteNeighbor(visitor, args);
    });
  } catch (error) {
    const fresh = await readVisit(user, hostUsername, now);
    return { ...failure(error, AT_NEIGHBOR), snapshot: fresh.snapshot };
  }
  return readVisit(user, hostUsername, now);
}
