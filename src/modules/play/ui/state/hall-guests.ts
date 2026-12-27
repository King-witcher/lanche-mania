import type { CharacterKey } from "@/modules/catalog";
import type { GameSnapshot, SyncSummary } from "../../application/contracts/snapshot";

/** What a customer leaves; Diamonds, only the one who came because of the high rating. */
export type Payment = { coins: number; xp: number; premium: number };

/**
 * A served customer the scene still has to act out. The server credits the
 * sale at the sync; the screen only counts it when the customer pays, after
 * eating. Until then the guest "holds" that money.
 */
export type HallGuest = {
  id: string;
  /** null: any dish on the counters. */
  recipeKey: string | null;
  /** null when there is nothing to show (a neighbor's café: the money is theirs). */
  pays: Payment | null;
  /** Who it has to be: the one who came because of the high rating. Anybody, for the others. */
  characterKey?: CharacterKey;
  sinceMs: number;
};

/** Enough for a busy hall between two syncs; more than this means the player was away. */
export const MAX_GUESTS_PER_SYNC = 8;
/** The balance never waits forever for a scene that cannot act the guest out (no seats, no WebGL). */
export const MAX_HOLD_MS = 5 * 60_000;

/** The customers of one sync that will walk in, taking turns between the dishes sold. */
export function guestsFromSync(sync: SyncSummary, nowMs: number): HallGuest[] {
  // One dish may come in several sales: a seasoning or the XP boost covered only a part of it, or the tip changed.
  const left = sync.sales.map((sale) => ({ ...sale }));
  const dishes = [...new Set(left.map((sale) => sale.recipeKey))].map((key) => left.filter((sale) => sale.recipeKey === key));
  const guests: HallGuest[] = [];
  const total = Math.min(MAX_GUESTS_PER_SYNC, left.reduce((sum, sale) => sum + sale.servings, 0));
  for (let turn = 0; guests.length < total; turn++) {
    const sale = dishes[turn % dishes.length].find(({ servings }) => servings > 0);
    if (!sale) continue;
    sale.servings -= 1;
    // The first one: whatever the scene leaves out, it is not the visitor.
    const visitor = guests.length === 0 ? sync.starVisitor : null;
    guests.push({
      id: `${nowMs}-${guests.length}`,
      recipeKey: sale.recipeKey,
      pays: { coins: sale.pricePerServing, xp: sale.xpPerServing, premium: visitor?.premium ?? 0 },
      characterKey: visitor?.characterKey,
      sinceMs: nowMs,
    });
  }
  return guests;
}

/** Guests still holding money when a new sync arrives, plus the ones it brought. */
export function addGuests(current: readonly HallGuest[], sync: SyncSummary, nowMs: number): HallGuest[] {
  return [...current.filter((guest) => nowMs - guest.sinceMs < MAX_HOLD_MS), ...guestsFromSync(sync, nowMs)];
}

export function heldBy(guests: readonly HallGuest[]): Payment {
  return guests.reduce(
    (sum, { pays }) => ({
      coins: sum.coins + (pays?.coins ?? 0),
      xp: sum.xp + (pays?.xp ?? 0),
      premium: sum.premium + (pays?.premium ?? 0),
    }),
    { coins: 0, xp: 0, premium: 0 },
  );
}

/** How many ate and paid since the first day, as far as the player has seen: not who the scene still has to act out. */
export const customersSeen = ({ dining }: Pick<GameSnapshot, "dining">, guests: readonly HallGuest[]): number =>
  Math.max(0, dining.customersServedTotal - guests.length);

/** The snapshot as the player should see it: without what the guests have not paid yet. */
export function withoutHeld(snapshot: GameSnapshot, guests: readonly HallGuest[]): GameSnapshot {
  if (guests.length === 0) return snapshot;
  const { wallet, progress } = snapshot;
  const held = heldBy(guests);
  return {
    ...snapshot,
    // Another device may already have spent what is held.
    wallet: { ...wallet, coins: Math.max(0, wallet.coins - held.coins), premium: Math.max(0, wallet.premium - held.premium) },
    // The level is already the new one: the bar never goes below its start.
    progress: { ...progress, xp: Math.max(progress.xpForCurrentLevel, progress.xp - held.xp) },
  };
}
