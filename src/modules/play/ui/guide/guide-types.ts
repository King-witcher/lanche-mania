import type { ShopSection } from "../interaction/overlay";

/** What the player has to touch next. */
export type GuideTarget =
  | { kind: "stove"; stoveId: string }
  /** A chair that brings nobody where it is. */
  | { kind: "chair"; itemId: string }
  /** Closed café: open it. */
  | { kind: "door" }
  | { kind: "shop"; section: ShopSection }
  | { kind: "panel"; panel: "staff" | "missions" | "pantry" };

/** One short sentence saying what to do now. Without a target, the player just waits. */
export type NextStep = { text: string; target: GuideTarget | null };
