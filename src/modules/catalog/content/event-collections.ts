import type { EventCollection } from "../types";
import { CHRISTMAS } from "./events/christmas";

/** What a piece is worth once its event is over, unless its collection says more: it stays as a memory, not as an advantage. */
export const DECOR_AFTER_EVENT = 1;

/**
 * Collections on sale for a while. They stay out of `FURNITURE` and `SURFACES`
 * on purpose: whatever reads those (level-up news, drawn challenges, missions,
 * the bot) must never count on a piece that leaves the shop. Never remove one
 * that already started: players keep its pieces.
 */
export const EVENT_COLLECTIONS: readonly EventCollection[] = [CHRISTMAS];
