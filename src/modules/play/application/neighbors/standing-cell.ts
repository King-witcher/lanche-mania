import type { CafeView } from "@/modules/cafe";
import type { Cell } from "@/modules/cafe/client";
import { arrivesAt, destinationOf, type SocialErrorCode } from "@/modules/social";
import { ensure } from "@/shared/kernel";
import type { NeighborContext } from "./neighbor-context";

/** Two servers may disagree a little about the time (the walk and the action can reach different ones). */
const CLOCK_SLACK_MS = 1_000;

/** Where the visitor stands in the host's café. Still walking, or not even there: refused with `code`. */
export async function standingCell({ visitor, host }: NeighborContext, code: SocialErrorCode): Promise<{ cell: Cell; cafe: CafeView }> {
  const [visit, cafe] = await Promise.all([
    visitor.social.getVisit({ visitorId: visitor.playerId, now: visitor.now }),
    host.cafe.getCafeView(host.playerId, host.now),
  ]);
  ensure(visit?.hostId === host.playerId, code);
  ensure(arrivesAt(visit) <= visitor.now.getTime() + CLOCK_SLACK_MS, code);
  return { cell: destinationOf(visit), cafe };
}
