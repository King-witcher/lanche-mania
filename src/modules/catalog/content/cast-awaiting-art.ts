import type { CustomerCharacter, Dialogue } from "../types";

/**
 * Customers ready to come in except for their art, so the hall does not have
 * them yet. When someone's files are in public/, move them to `CUSTOMERS` and
 * their conversations to `dialogues.ts` (one between two people waits for
 * both): characters.test.ts fails until then.
 */
export const CUSTOMERS_AWAITING_ART: readonly CustomerCharacter[] = [];

export const DIALOGUES_AWAITING_ART: readonly Dialogue[] = [];
