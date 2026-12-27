import { findResident } from "@/modules/catalog";
import { destinationOf } from "@/modules/social";
import type { PlayContext } from "../pipeline/context";
import type { StrollTarget } from "../contracts/presence";
import { residentRoom } from "../../domain/resident-room";
import { findWay, isTheirSeat } from "./find-way";

export type WalkAtCafeArgs = { hostId: string; target?: StrollTarget; isAway?: boolean; hasJustLeft?: boolean };

/**
 * One piece of news from a player (GDD §12): they are still there, with their hands
 * on the game or not, or want to walk somewhere. Whoever has just arrived comes in. No lock: it writes only the
 * player's own place.
 */
export async function walkAtCafe(ctx: PlayContext, { hostId, target, isAway = false, hasJustLeft = false }: WalkAtCafeArgs): Promise<void> {
  const current = await ctx.social.getVisit({ visitorId: ctx.playerId, now: ctx.now });
  // The same player on two screens: only the one where they walk moves them.
  if (current && current.hostId !== hostId && !target) return;
  const visit = current?.hostId === hostId ? current : null;
  if (visit && !target) return ctx.social.renewVisit({ visit, isAway, hasJustLeft, now: ctx.now });
  // The tab was closed, and this came after the goodbye: it must not bring them back.
  if (hasJustLeft) return;
  // Before they are there again: what they said on another visit is over too.
  if (!visit) await ctx.social.forgetOldLines({ hostId, now: ctx.now });
  const goal: StrollTarget = target ?? { to: "inside" };
  const resident = findResident(hostId);
  const cafe = resident ? residentRoom(resident) : await ctx.cafe.getRoomView(hostId);
  // Already in that chair, or on the way to it: starting over would take the dish off the table.
  if (visit && goal.to === "seat" && isTheirSeat(cafe, goal, destinationOf(visit))) return ctx.social.renewVisit({ visit, isAway: false, now: ctx.now });
  const others = (await ctx.social.listVisits({ hostId, now: ctx.now })).filter(({ visitorId }) => visitorId !== ctx.playerId);
  const path = findWay(cafe, visit, goal, others, ctx.now.getTime());
  await ctx.social.startStroll({ visitorId: ctx.playerId, hostId, now: ctx.now, path });
}
