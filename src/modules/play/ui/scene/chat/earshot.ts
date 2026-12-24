import type { Point } from "../iso";

/** Where somebody is while they talk: at a table, or standing (`tableId` null). `pos` is in fractional tiles. */
export type TalkSpot = { pos: Point; tableId: string | null };

/** How far people still talk without raising their voice, in tiles: strangers only to the next chair, those with a story to the next table. */
export const STRANGERS_REACH = 2.5;
export const FRIENDS_REACH = 4.5;

/** Sharing a table is being together, however big it is. */
export function tilesApart(a: TalkSpot, b: TalkSpot): number {
  if (a.tableId !== null && a.tableId === b.tableId) return 0;
  return Math.hypot(a.pos.x - b.pos.x, a.pos.y - b.pos.y);
}
