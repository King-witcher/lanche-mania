import { blockedCells, cellsBeside } from "@/modules/cafe/client";
import { arrivesAt, destinationOf, SocialError } from "@/modules/social";
import { ensure } from "@/shared/kernel";
import type { NeighborContext } from "./neighbor-context";

/** Two servers may disagree a little about the time (the walk and the action can reach different ones). */
const CLOCK_SLACK_MS = 1_000;

/** Whatever a visitor does at a neighbor's, they walked there first (GDD §12). */
export async function ensureBeside({ visitor, host }: NeighborContext, itemId: string): Promise<void> {
  const [visit, cafe] = await Promise.all([
    visitor.social.getVisit({ visitorId: visitor.playerId, now: visitor.now }),
    host.cafe.getCafeView(host.playerId, host.now),
  ]);
  const item = cafe.items.find(({ id }) => id === itemId);
  ensure(item, "cafe.item_not_found");
  ensure(visit?.hostId === host.playerId, SocialError.tooFar);
  ensure(arrivesAt(visit) <= visitor.now.getTime() + CLOCK_SLACK_MS, SocialError.tooFar);
  const { x, y } = destinationOf(visit);
  const room = { size: cafe.size, blocked: blockedCells(cafe.items) };
  ensure(cellsBeside(room, item).some((cell) => cell.x === x && cell.y === y), SocialError.tooFar);
}
