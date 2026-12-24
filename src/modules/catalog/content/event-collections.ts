import type { EventCollection } from "../types";
import { CHRISTMAS } from "./events/christmas";

/** What a piece is worth once its event is over, unless its collection says more: it stays as a memory, not as an advantage. */
export const DECOR_AFTER_EVENT = 1;

/** Prices and scores of an event are written for players up to this level. */
export const EVENT_BASE_LEVEL = 15;

/**
 * How many times more a piece of an event costs and decorates at this level. Everybody meets the same event, but the
 * coins of a level and the points of a room grow close to the square of the level: with fixed numbers, a
 * collection that was a lot at 15 was pocket money and went unnoticed at 30 (GDD §8).
 */
export const eventGrowth = (playerLevel: number): number => Math.max(1, (playerLevel / EVENT_BASE_LEVEL) ** 2);

/**
 * Collections on sale for a while. They stay out of `FURNITURE` and `SURFACES`
 * on purpose: whatever reads those (level-up news, drawn challenges, missions,
 * the bot) must never count on a piece that leaves the shop. Never remove one
 * that already started: players keep its pieces.
 */
export const EVENT_COLLECTIONS: readonly EventCollection[] = [CHRISTMAS];
