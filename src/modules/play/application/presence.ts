/**
 * Contract between the play server and both screens about who is walking
 * around a café (GDD §12). Asked every second, so it carries nothing else.
 * Serializable: timestamps are ms epoch numbers.
 */
import type { MealView, Tile, WordsView } from "@/modules/social/client";
import type { Failure } from "./failure";

export type PersonView = {
  id: string;
  name: string;
  avatarKey: string;
  /** The owner of the café, walking around it. */
  isHost: boolean;
  /** Tiles of their last walk, one step apart. x < 0 is the street, outside the door. */
  path: readonly Tile[];
  startedAt: number;
  /** Ordered moments ago at the table where they are: a waiter brings it. */
  meal: MealView | null;
  /** Said out loud moments ago. */
  words: WordsView | null;
};

export type PresenceView = {
  serverNow: number;
  /** As last saved: a café that closes by itself is known closed first by the visit's own sync. */
  isOpen: boolean;
  /** The owner is at somebody else's café right now, so not here. */
  isHostOut: boolean;
  people: PersonView[];
};

/** Where a player wants to go. `item`: next to that piece. `seat`: onto that chair, or onto any free one. */
export type StrollTarget =
  | { to: "door" }
  | { to: "inside" }
  | { to: "cell"; x: number; y: number }
  | { to: "item"; itemId: string }
  | { to: "seat"; chairId?: string };

export type PresenceResult = { ok: true; presence: PresenceView } | Failure;
