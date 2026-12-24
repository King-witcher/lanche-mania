import { isOnStreet } from "@/modules/cafe/client";
import { destinationOf } from "@/modules/social";
import type { PlayContext } from "../context";
import type { StrollTarget } from "../presence";
import { findWay, isTheirSeat } from "./find-way";

export type WalkAtCafeArgs = { hostId: string; target?: StrollTarget };

/**
 * One piece of news from a player (GDD §12): they are still there, or want to
 * walk somewhere. While the café is closed visitors wait at the door,
 * wherever they wanted to go; who waited comes in when it opens. The owner has
 * the key. No lock: it writes only the player's own place.
 */
export async function walkAtCafe(ctx: PlayContext, { hostId, target }: WalkAtCafeArgs): Promise<void> {
  const [{ isOpen }, current] = await Promise.all([
    ctx.dining.getOpening(hostId),
    ctx.social.getVisit({ visitorId: ctx.playerId, now: ctx.now }),
  ]);
  // The same player on two screens: only the one where they walk moves them.
  if (current && current.hostId !== hostId && !target) return;
  const visit = current?.hostId === hostId ? current : null;
  const isWaiting = visit !== null && isOnStreet(destinationOf(visit));
  const mayEnter = isOpen || hostId === ctx.playerId;
  const goal: StrollTarget | undefined = mayEnter ? (target ?? (visit && !isWaiting ? undefined : { to: "inside" })) : { to: "door" };

  if (visit && (!goal || (goal.to === "door" && isWaiting))) return ctx.social.renewVisit({ visit, now: ctx.now });
  if (!goal) return;
  const cafe = await ctx.cafe.getRoomView(hostId);
  // Already in that chair, or on the way to it: starting over would take the dish off the table.
  if (visit && goal.to === "seat" && isTheirSeat(cafe, goal, destinationOf(visit))) return ctx.social.renewVisit({ visit, now: ctx.now });
  const others = (await ctx.social.listVisits({ hostId, now: ctx.now })).filter(({ visitorId }) => visitorId !== ctx.playerId);
  const path = findWay(cafe, visit, goal, others, ctx.now.getTime());
  await ctx.social.startStroll({ visitorId: ctx.playerId, hostId, now: ctx.now, path });
}
