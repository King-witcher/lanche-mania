import type { EventTalk } from "@/modules/catalog";
import type { Payment } from "../../state/hall-guests";
import { cellKey, isInsideGrid, type Cell, type Point } from "../iso";
import type { HallLayout } from "./hall-layout";

/** What the snapshot says about the hall, for the people in it. */
export type HallMood = {
  layout: HallLayout;
  door: Cell;
  /** 1..5: a good name brings Aurora more often. */
  stars: number;
  /** 0..1: how many of those who eat leave in love with the room. Only for show. */
  charm: number;
  waiters: readonly { name: string }[];
  /** The dish on each counter that has food: the same one may be on several. */
  dishKeys: string[];
  /** Still in the first rush of the grand opening. */
  isBrandNew: boolean;
  /** What the events of now give people to say. */
  eventTalk: readonly EventTalk[];
};

export type HallEvents = {
  /** Finished eating: what they paid, and where it rises from. */
  onPaid: (reward: Payment, at: Point) => void;
  /** Exactly once per guest, paid on screen or not. */
  onSettled: (guestId: string) => void;
};

/** There is a single dish to choose from. A café that has just opened is forgiven: its player has little else to cook. */
export const hasShortMenu = ({ dishKeys, isBrandNew }: HallMood) => !isBrandNew && new Set(dishKeys).size === 1;

/** The first tile past the leaf's reach, so nobody walks through the open door; its own tile when that one is taken. */
export function insideDoor({ door, layout }: HallMood): Cell {
  const inside = { x: door.x + 1, y: door.y };
  return layout.blocked.has(cellKey(inside)) || !isInsideGrid(inside, layout.size) ? door : inside;
}

export const isSameCell = (a: Cell, b: Cell) => a.x === b.x && a.y === b.y;
