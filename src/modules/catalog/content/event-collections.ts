import type { EventCollection } from "../types";
import { CHRISTMAS } from "./events/christmas";

/** Prices of an event are written for players up to this level. */
export const EVENT_BASE_LEVEL = 15;

/**
 * How many times more a piece of an event costs at this level. Everybody meets the same event and gets the same share
 * of customers more from it, but the coins of a level grow close to its square: at fixed prices, a collection that was
 * a lot at 15 would be pocket money at 30 (GDD §8).
 */
export const eventGrowth = (playerLevel: number): number => Math.max(1, (playerLevel / EVENT_BASE_LEVEL) ** 2);

/**
 * Collections on sale for a while. They stay out of `FURNITURE` and `SURFACES`
 * on purpose: whatever reads those (level-up news, drawn challenges, missions,
 * the bot) must never count on a piece that leaves the shop. Never remove one
 * that already started: players keep its pieces.
 */
export const EVENT_COLLECTIONS: readonly EventCollection[] = [CHRISTMAS];
