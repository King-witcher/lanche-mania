import { MINUTE } from "@/shared/kernel";

/** Whether the café takes customers (docs/GDD.md §6): closed, nobody comes; reopened, customers come back little by little. */
export type Opening = {
  isOpen: boolean;
  /** When it last opened again; null for a café that never closed. */
  reopenedAtMs: number | null;
  /** Set by the player: it closes by itself when the last serving is eaten. Never true while closed. */
  closesWhenEmpty: boolean;
};

export const ALWAYS_OPEN: Opening = { isOpen: true, reopenedAtMs: null, closesWhenEmpty: false };

/**
 * How long the usual flow takes to come back. It is what closing costs: with
 * 30 min it pays off for absences, not to cover each empty counter while
 * playing. Longer, and a big hall would do better open all night with no food.
 */
export const WARM_UP_MS = 30 * MINUTE;
/** Not zero: right after opening, someone shows up within minutes. */
export const FIRST_MOVEMENT = 0.25;

/** 0..1: the share of the usual customers who come at that moment. */
export function movementAt({ isOpen, reopenedAtMs }: Opening, atMs: number): number {
  if (!isOpen) return 0;
  if (reopenedAtMs === null) return 1;
  const warmth = Math.min(1, Math.max(0, (atMs - reopenedAtMs) / WARM_UP_MS));
  return FIRST_MOVEMENT + (1 - FIRST_MOVEMENT) * warmth;
}

/** Opening an open café changes nothing: its movement does not start over. */
export function openOrClose(opening: Opening, isOpen: boolean, nowMs: number): Opening {
  if (opening.isOpen === isOpen) return opening;
  return { isOpen, reopenedAtMs: isOpen ? nowMs : opening.reopenedAtMs, closesWhenEmpty: false };
}

/** Sets or cancels closing when the food runs out. A closed café has nothing to wait for. */
export function scheduleClosing(opening: Opening, closesWhenEmpty: boolean): Opening {
  return opening.isOpen ? { ...opening, closesWhenEmpty } : opening;
}
