import type { RoomView } from "@/modules/cafe/client";
import {
  blockedCells,
  type Cell,
  cellsAround,
  doorCell,
  doorstepCell,
  entranceCells,
  seatSpots,
  sitPath,
  streetCell,
  walkPath,
  type WalkableRoom,
} from "@/modules/cafe/client";
import { destinationOf, type Stroll, tileAt } from "@/modules/social/client";
import { DomainError, ensure } from "@/shared/kernel";
import type { StrollTarget } from "../presence";

/** The way from where somebody is, or from the street, to where they want to go. Pure: the server decides with it and, at a resident's café, the screen. */
export function findWay(cafe: RoomView, visit: Stroll | null, target: StrollTarget, others: readonly Stroll[], nowMs: number): Cell[] {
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
function findSeat(cafe: RoomView, room: WalkableRoom, visit: Stroll | null, { chairId }: SeatTarget, others: readonly Stroll[], nowMs: number): Cell[] {
  const free = seatSpots(cafe).filter(({ cell }) => !others.some((other) => isSame(destinationOf(other), cell)));
  const wanted = free.filter((seat) => seat.chairId === chairId);
  const starts = [...(visit ? [tileAt(visit, nowMs)] : []), streetCell(cafe.size)];
  for (const seats of [wanted, free]) {
    for (const from of starts) {
      const path = sitPath(room, from, seats.map(({ cell }) => cell));
      if (path) return path;
    }
  }
  throw new DomainError("social.no_seat");
}

export const isTheirSeat = (cafe: RoomView, { chairId }: SeatTarget, cell: Cell) =>
  seatSpots(cafe).some((seat) => isSame(seat.cell, cell) && (!chairId || seat.chairId === chairId));

function goalsOf(cafe: RoomView, room: WalkableRoom, target: Exclude<StrollTarget, SeatTarget>): Cell[] {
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
      return cellsAround(cafe, item);
    }
  }
}

const isSame = (a: Cell, b: Cell) => a.x === b.x && a.y === b.y;
