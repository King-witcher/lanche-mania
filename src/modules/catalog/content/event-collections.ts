import type { EventCollection } from "../types";
import { CHRISTMAS } from "./events/christmas";

/**
 * Collections on sale for a while, and dishes cooked only then. They stay out of `FURNITURE`, `SURFACES` and `RECIPES`
 * on purpose: whatever reads those (level-up news, drawn challenges, missions,
 * the bot) must never count on what goes away. Never remove one
 * that already started: players keep its pieces, and its dishes may still be on their stoves and counters. Each piece costs the same at any level, like the rest of the shop
 * (docs/decisions/decoracao.md, 2026-12-26): for who is far ahead, add a dearer piece with a higher level.
 */
export const EVENT_COLLECTIONS: readonly EventCollection[] = [CHRISTMAS];
