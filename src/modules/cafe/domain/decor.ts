import { eventCollectionOf, isEventOpen, isStartingPiece, isTrophy, type FurnitureKind, type SurfaceKind } from "@/modules/catalog";
import { completeSets } from "./decor-sets";
import { requireFurniture } from "./furniture";
import type { RoomPieces } from "./room-pieces";
import { requireSurface } from "./surfaces";

/** What decorates a café: the pieces it always has, and the ones that are only for the looks, on the floor or on the wall. */
export type DecorGroup = Exclude<FurnitureKind, "wall_decor"> | SurfaceKind;
export const decorGroupOf = (kind: FurnitureKind | SurfaceKind): DecorGroup => (kind === "wall_decor" ? "decor" : kind);

/**
 * What each piece adds to the looks of the room, whatever its price or style;
 * the plain ones of the start add nothing (GDD §6). 10 points are 1% more
 * popularity: a scale this fine, so that a single chair is worth something.
 */
export const DECOR_POINTS: Readonly<Record<DecorGroup, number>> = {
  chair: 3,
  table: 10,
  counter: 10,
  stove: 10,
  floor: 50,
  wall: 50,
  door: 50,
  decor: 20,
};
export const DECOR_GROUPS = Object.keys(DECOR_POINTS) as DecorGroup[];
/** Each different piece of an event also adds this while it is on, beyond every limit. */
export const EVENT_POINTS = DECOR_POINTS.decor;
/** Each different trophy adds this, always beyond the limit: whoever has one never has to choose between it and the rest. */
export const TROPHY_POINTS = DECOR_POINTS.decor;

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
  const furniture = room.items.map(({ furnitureKey }) => requireFurniture(furnitureKey));
  const surfaces = [room.floorKey, room.wallKey, room.doorKey].map((key) => requireSurface(key));
  const all = [...furniture, ...surfaces];
  const keysOf = (group: DecorGroup) => all.filter(({ kind }) => decorGroupOf(kind) === group).map(({ key }) => key);
  const limits = decorLimits(room.size);

  const count = (group: Exclude<DecorGroup, "decor">): DecorCount => {
    const keys = keysOf(group);
    const plain = keys.filter(isStartingPiece).length;
    return { pieces: keys.length - plain, limit: limits[group], plain };
  };
  const fromEvent = new Set(all.map(({ key }) => key).filter((key) => isInEvent(key, nowMs)));
  const trophies = new Set(all.map(({ key }) => key).filter(isTrophy));
  // The first of each trophy and of each decor piece of the event counts there, beyond the limit; its copies are decor like any other.
  const decor = keysOf("decor");
  const usualDecor = decor.length - new Set(decor.filter((key) => fromEvent.has(key) || trophies.has(key))).size + completeSets(room).length;
  const groups: RoomDecor["groups"] = {
    chair: count("chair"),
    table: count("table"),
    counter: count("counter"),
    stove: count("stove"),
    floor: count("floor"),
    wall: count("wall"),
    door: count("door"),
    // The plant every café comes with counts too.
    decor: { pieces: usualDecor, limit: limits.decor, plain: 0 },
  };

  const usual = DECOR_GROUPS.reduce((sum, group) => sum + Math.min(groups[group].pieces, groups[group].limit) * DECOR_POINTS[group], 0);
  return { groups, points: usual + fromEvent.size * EVENT_POINTS + trophies.size * TROPHY_POINTS };
}

function isInEvent(key: string, nowMs: number): boolean {
  const event = eventCollectionOf(key);
  return event !== undefined && isEventOpen(event, nowMs);
}
