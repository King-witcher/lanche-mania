import type { CafeView } from "@/modules/cafe";
import {
  blockedCells,
  type Cell,
  cellsBeside,
  doorCell,
  doorstepCell,
  entranceCells,
  isOnStreet,
  streetCell,
  walkPath,
  type WalkableRoom,
} from "@/modules/cafe/client";
import { destinationOf, tileAt, type VisitView } from "@/modules/social";
import { ensure } from "@/shared/kernel";
import type { PlayContext } from "../context";
import type { StrollTarget } from "../presence";

export type WalkAtNeighborArgs = { hostId: string; target?: StrollTarget };

/**
 * One piece of news from a visitor (GDD §12): they are still there, or want to
 * walk somewhere. The first one brings them in from the street. While the café
 * is closed everybody waits at the door, wherever they wanted to go. No lock:
 * it writes only the visitor's own place. Returns whether the café is open.
 */
export async function walkAtNeighbor(ctx: PlayContext, { hostId, target }: WalkAtNeighborArgs): Promise<{ isOpen: boolean }> {
  const visitInput = { visitorId: ctx.playerId, hostId, now: ctx.now };
  const [{ opening }, visit] = await Promise.all([ctx.dining.getDiningView(hostId), ctx.social.getVisit(visitInput)]);
  const { isOpen } = opening;
  const goal: StrollTarget | undefined = isOpen ? (target ?? (visit ? undefined : { to: "inside" })) : { to: "door" };
  const isWaiting = visit !== null && isOnStreet(destinationOf(visit));

  if (!goal || (goal.to === "door" && isWaiting)) {
    await ctx.social.renewVisit(visitInput);
    return { isOpen };
  }
  const cafe = await ctx.cafe.getCafeView(hostId);
  const others = (await ctx.social.listVisits({ hostId, now: ctx.now })).filter(({ visitorId }) => visitorId !== ctx.playerId);
  await ctx.social.startStroll({ ...visitInput, path: findWay(cafe, visit, goal, others, ctx.now.getTime()) });
  return { isOpen };
}

function findWay(cafe: CafeView, visit: VisitView | null, target: StrollTarget, others: readonly VisitView[], nowMs: number): Cell[] {
  const room = { size: cafe.size, blocked: blockedCells(cafe.items) };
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

function goalsOf(cafe: CafeView, room: WalkableRoom, target: StrollTarget): Cell[] {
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
