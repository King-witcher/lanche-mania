import {
  eventCollectionOf,
  isEventOpen,
  isStartingPiece,
  isTrophy,
  type EventCollection,
  type Furniture,
  type FurnitureKind,
  type Surface,
  type SurfaceKind,
} from "@/modules/catalog";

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

export type DecorWorth = {
  group: DecorGroup;
  /** One of the plain ones of the start, in any color. The plant every café comes with is not: it is decor like any other. */
  isPlain: boolean;
  /** What it adds as one more of its group, if the room still takes it. */
  withinLimit: number;
  /** What it adds in any room, however full. */
  beyondLimit: number;
  /** The event of the piece, while it is on. */
  event: EventCollection | null;
};

/**
 * What one piece is worth to the looks of a room. Only the first of each trophy
 * and of each piece of an event that is on adds beyond the limit, and decor that
 * does so takes nobody's place: its copies are decor like any other.
 */
export function decorWorth({ key, kind }: Pick<Furniture | Surface, "key" | "kind">, isFirst: boolean, nowMs: number): DecorWorth {
  const group = decorGroupOf(kind);
  const isPlain = group !== "decor" && isStartingPiece(key);
  const collection = eventCollectionOf(key);
  const event = collection && isEventOpen(collection, nowMs) ? collection : null;
  const beyondLimit = isFirst ? (event ? EVENT_POINTS : 0) + (isTrophy(key) ? TROPHY_POINTS : 0) : 0;
  const isApart = group === "decor" && beyondLimit > 0;
  return { group, isPlain, withinLimit: isPlain || isApart ? 0 : DECOR_POINTS[group], beyondLimit, event };
}
