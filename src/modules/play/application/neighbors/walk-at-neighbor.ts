import type { CafeView } from "@/modules/cafe";
import {
  blockedCells,
  type Cell,
  cellsBeside,
  doorCell,
  doorstepCell,
  entranceCells,
  isOnStreet,
  seatSpots,
  sitPath,
  streetCell,
  walkPath,
  type WalkableRoom,
} from "@/modules/cafe/client";
import { destinationOf, SocialError, tileAt, type VisitView } from "@/modules/social";
import { DomainError, ensure } from "@/shared/kernel";
import type { PlayContext } from "../context";
import type { StrollTarget } from "../presence";

export type WalkAtNeighborArgs = { hostId: string; target?: StrollTarget };

/**
 * One piece of news from a visitor (GDD §12): they are still there, or want to
 * walk somewhere. While the café is closed everybody waits at the door,
 * wherever they wanted to go; who waited comes in when it opens. No lock: it
 * writes only the visitor's own place.
 */
export async function walkAtNeighbor(ctx: PlayContext, { hostId, target }: WalkAtNeighborArgs): Promise<void> {
  const [{ isOpen }, current] = await Promise.all([
    ctx.dining.getOpening(hostId),
    ctx.social.getVisit({ visitorId: ctx.playerId, now: ctx.now }),
  ]);
  // The same player on two screens: only the one where they walk moves them.
  if (current && current.hostId !== hostId && !target) return;
  const visit = current?.hostId === hostId ? current : null;
  const isWaiting = visit !== null && isOnStreet(destinationOf(visit));
  const goal: StrollTarget | undefined = isOpen ? (target ?? (visit && !isWaiting ? undefined : { to: "inside" })) : { to: "door" };

  if (visit && (!goal || (goal.to === "door" && isWaiting))) return ctx.social.renewVisit({ visit, now: ctx.now });
  if (!goal) return;
  const cafe = await ctx.cafe.getCafeView(hostId, ctx.now);
  // Already in that chair, or on the way to it: starting over would take the dish off the table.
  if (visit && goal.to === "seat" && isTheirSeat(cafe, goal, destinationOf(visit))) return ctx.social.renewVisit({ visit, now: ctx.now });
  const others = (await ctx.social.listVisits({ hostId, now: ctx.now })).filter(({ visitorId }) => visitorId !== ctx.playerId);
  const path = findWay(cafe, visit, goal, others, ctx.now.getTime());
  await ctx.social.startStroll({ visitorId: ctx.playerId, hostId, now: ctx.now, path });
}

function findWay(cafe: CafeView, visit: VisitView | null, target: StrollTarget, others: readonly VisitView[], nowMs: number): Cell[] {
  const room = { size: cafe.size, blocked: blockedCells(cafe.items) };
  if (target.to === "seat") return findSeat(cafe, room, visit, target, others, nowMs);
  const goals = goalsOf(cafe, room, target);
  // Two people do not stop on the same tile when there is another one.
  const free = goals.filter((cell) => !others.some((other) => isSame(destinationOf(other), cell)));
  const wayFrom = (from: Cell) => walkPath(room, from, free) ?? walkPath(room, from, goals);

  const street = streetCell(cafe.size);
  // Furniture put around them must not trap a visitor: they come in again.
  const path = (visit && wayFrom(tileAt(visit, nowMs))) ?? wayFrom(street);
  if (path) return path;
  // Not a free tile past the door: at least on it.
  const doorway = target.to === "inside" && walkPath(room, street, [doorCell(cafe.size)]);
  ensure(doorway, "cafe.unreachable");
  return doorway;
}

type SeatTarget = Extract<StrollTarget, { to: "seat" }>;

/** To the chair they asked for or, when it is taken or out of reach, to the closest free one. */
function findSeat(cafe: CafeView, room: WalkableRoom, visit: VisitView | null, { chairId }: SeatTarget, others: readonly VisitView[], nowMs: number): Cell[] {
  const free = seatSpots(cafe).filter(({ cell }) => !others.some((other) => isSame(destinationOf(other), cell)));
  const wanted = free.filter((seat) => seat.chairId === chairId);
  const starts = [...(visit ? [tileAt(visit, nowMs)] : []), streetCell(cafe.size)];
  for (const seats of [wanted, free]) {
    for (const from of starts) {
      const path = sitPath(room, from, seats.map(({ cell }) => cell));
      if (path) return path;
    }
  }
  throw new DomainError(SocialError.noSeat);
}

const isTheirSeat = (cafe: CafeView, { chairId }: SeatTarget, cell: Cell) =>
  seatSpots(cafe).some((seat) => isSame(seat.cell, cell) && (!chairId || seat.chairId === chairId));

function goalsOf(cafe: CafeView, room: WalkableRoom, target: Exclude<StrollTarget, SeatTarget>): Cell[] {
  switch (target.to) {
    case "door":
      return [doorstepCell(cafe.size)];
    case "inside":
      return entranceCells(room);
    case "cell":
      return [{ x: target.x, y: target.y }];
    case "item": {
      const item = cafe.items.find(({ id }) => id === target.itemId);
      ensure(item, "cafe.item_not_found");
      return cellsBeside(room, item);
    }
  }
}

const isSame = (a: Cell, b: Cell) => a.x === b.x && a.y === b.y;
