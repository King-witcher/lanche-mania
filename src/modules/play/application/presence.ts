/**
 * Contract between the play server and both screens about who is walking
 * around a café (GDD §12). Asked every second, so it carries nothing else.
 * Serializable: timestamps are ms epoch numbers.
 */
import type { Tile } from "@/modules/social/client";
import type { Failure } from "./failure";

export type PersonView = {
  id: string;
  name: string;
  avatarKey: string;
  /** Tiles of their last walk, one step apart. x < 0 is the street, outside the door. */
  path: readonly Tile[];
  startedAt: number;
};

export type PresenceView = {
  serverNow: number;
  /** As last saved: a café that closes by itself is known closed first by the visit's own sync. */
  isOpen: boolean;
  people: PersonView[];
};

/** Where a visitor wants to go. `item`: next to that piece. */
export type StrollTarget = { to: "door" } | { to: "inside" } | { to: "cell"; x: number; y: number } | { to: "item"; itemId: string };

export type PresenceResult = { ok: true; presence: PresenceView } | Failure;
