import type { Favor, NeighborAction, NewNeighborAction } from "../domain/neighbor-action";
import type { OrderRecord } from "../domain/neighbor-limits";
import type { Tile } from "../domain/stroll";

export interface NeighborActionRepository {
  insert(action: NewNeighborAction): Promise<void>;
  /** Orders this visitor placed at any neighbor since `since`. */
  listOrdersSince(visitorId: string, since: Date): Promise<OrderRecord[]>;
  /** What this visitor did for this host since `since`, besides eating. */
  listFavorsSince(visitorId: string, hostId: string, since: Date): Promise<Favor[]>;
  /** Messes from `oldestSlot` on that somebody cleaned at this host's café. */
  listCleanedMesses(hostId: string, oldestSlot: number): Promise<number[]>;
  /** Actions at the host's café the host has not seen yet, oldest first; marks them seen. */
  takeUnseen(hostId: string, now: Date, limit: number): Promise<NeighborAction[]>;
}

export interface FavoriteRepository {
  /** Ids of the neighbors this player starred. */
  listByPlayer(playerId: string): Promise<string[]>;
  add(playerId: string, neighborId: string, now: Date): Promise<void>;
  remove(playerId: string, neighborId: string): Promise<void>;
}

export type VisitRecord = { visitorId: string; hostId: string; path: readonly Tile[]; startedAt: Date; seenAt: Date };

export type MealRecord = { recipeKey: string; orderedAt: Date };

export interface VisitRepository {
  find(visitorId: string): Promise<VisitRecord | null>;
  /** Those seen after `seenSince`, each with the last dish ordered from where they are now, if after `mealsSince`. */
  listByHost(hostId: string, seenSince: Date, mealsSince: Date): Promise<(VisitRecord & { meal: MealRecord | null })[]>;
  /*
   * Requests of the same visitor may arrive out of order: in all three, one
   * older than the last walk (or than the leaving) changes nothing.
   */
  save(visit: VisitRecord): Promise<void>;
  /** Marks the visitor as seen now. */
  renew(visitorId: string, hostId: string, now: Date): Promise<void>;
  end(visitorId: string, hostId: string, now: Date): Promise<void>;
}

export type NewLetter = { id: string; senderId: string; recipientId: string; body: string; sentAt: Date };
export type LetterRecord = { id: string; senderId: string; body: string; sentAt: Date; readAt: Date | null };

export interface LetterRepository {
  insert(letter: NewLetter): Promise<void>;
  wasSent(id: string, senderId: string): Promise<boolean>;
  /** Letters this player sent to anyone after `since`. */
  countSentSince(senderId: string, since: Date): Promise<number>;
  countUnread(senderId: string, recipientId: string): Promise<number>;
  /** Unread first, then the newest. */
  listByRecipient(recipientId: string, limit: number): Promise<LetterRecord[]>;
  /** Changes nothing when it was already read, or is not in this player's mailbox. */
  markRead(id: string, recipientId: string, now: Date): Promise<void>;
}

export type SocialDeps = {
  actions: NeighborActionRepository;
  favorites: FavoriteRepository;
  letters: LetterRepository;
  visits: VisitRepository;
};
