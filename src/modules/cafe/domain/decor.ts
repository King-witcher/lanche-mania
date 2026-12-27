import { completeSets } from "./decor-sets";
import { DECOR_GROUPS, DECOR_POINTS, decorWorth, type DecorGroup } from "./decor-worth";
import { requireFurniture } from "./furniture";
import type { RoomPieces } from "./room-pieces";
import { requireSurface } from "./surfaces";

/** Enough for a kitchen and a hall of any style: few big tables or many small ones, a lot of stoves or just some. */
const FURNISHED = 5;

/**
 * How many pieces of each group count. A bigger room takes more to look cared
 * for: as many chairs as its waiters can serve, 21 in the smallest and 56 in the
 * biggest. Past that they are only for the looks: nobody has to crowd the room.
 */
export function decorLimits(size: number): Record<DecorGroup, number> {
  const decor = size - 4;
  return { decor, chair: Math.floor(decor * 3.5), table: FURNISHED, counter: FURNISHED, stove: FURNISHED, floor: 1, wall: 1, door: 1 };
}

export type DecorCount = {
  /** Pieces of the group in the room, equal or not, but for the plain ones. A complete set is worth one more piece of decor. */
  pieces: number;
  /** How many of those count in a room of this size. */
  limit: number;
  /** Plain ones still there. */
  plain: number;
};

export type RoomDecor = {
  groups: Record<DecorGroup, DecorCount>;
  /** All of it together. Always a whole number. */
  points: number;
};

/**
 * Looks of the room (GDD §6). It asks for a furnished room and never for a
 * dearer one: every style is worth the same, so nobody has to change theirs to
 * keep up (docs/decisions/decoracao.md, 2026-12-25). The dining module turns
 * it into popularity.
 */
export function roomDecor(room: RoomPieces, nowMs: number): RoomDecor {
  const limits = decorLimits(room.size);
  const groups = Object.fromEntries(
    DECOR_GROUPS.map((group) => [group, { pieces: 0, limit: limits[group], plain: 0 }]),
  ) as RoomDecor["groups"];
  let points = 0;

  const furniture = room.items.map(({ furnitureKey }) => requireFurniture(furnitureKey));
  const surfaces = [room.floorKey, room.wallKey, room.doorKey].map((key) => requireSurface(key));
  const seen = new Set<string>();
  for (const piece of [...furniture, ...surfaces]) {
    const { group, isPlain, withinLimit, beyondLimit } = decorWorth(piece, !seen.has(piece.key), nowMs);
    seen.add(piece.key);
    if (isPlain) groups[group].plain += 1;
    if (withinLimit > 0) groups[group].pieces += 1;
    points += beyondLimit;
  }
  groups.decor.pieces += completeSets(room).length;

  for (const group of DECOR_GROUPS) points += Math.min(groups[group].pieces, groups[group].limit) * DECOR_POINTS[group];
  return { groups, points };
}
