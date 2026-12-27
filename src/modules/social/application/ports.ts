import type { SentGift } from "../domain/gift";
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

/** `isAway`: the game is open, but nobody has touched it for a while. */
export type VisitRecord = { visitorId: string; hostId: string; path: readonly Tile[]; startedAt: Date; seenAt: Date; isAway: boolean };

export type MealRecord = { recipeKey: string; orderedAt: Date };

export type GuestRecord = VisitRecord & { meal: MealRecord | null };

export interface VisitRepository {
  find(visitorId: string): Promise<VisitRecord | null>;
  /** Those seen after `seenSince`, each with the last dish ordered from where they are now, if after `mealsSince`. */
  listByHost(hostId: string, seenSince: Date, mealsSince: Date): Promise<GuestRecord[]>;
  /*
   * Requests of the same visitor may arrive out of order: in all of these, one
   * older than the last walk (or than the leaving) changes nothing.
   */
  save(visit: VisitRecord): Promise<void>;
  /** Marks the visitor as seen now, awake or away. */
  renew(visitorId: string, hostId: string, now: Date, isAway: boolean): Promise<void>;
  end(visitorId: string, hostId: string, now: Date): Promise<void>;
}

export type NewSpokenLine = { id: string; speakerId: string; hostId: string; text: string; saidAt: Date };
export type SpokenLineRecord = { id: string; speakerId: string; text: string; saidAt: Date };

export interface SpeechRepository {
  /** Also marks the speaker as seen and awake. The same id again adds nothing. False when they were not seen at this host's café after `seenSince`. */
  say(line: NewSpokenLine, seenSince: Date): Promise<boolean>;
  /** Said there after `since`, oldest first. */
  listRecent(hostId: string, since: Date): Promise<SpokenLineRecord[]>;
  /** The same, and what the owner has not heard yet, however old. */
  listForHost(hostId: string, since: Date): Promise<SpokenLineRecord[]>;
  /** The owner heard these; ids of other cafés change nothing. */
  markHeard(hostId: string, ids: readonly string[], now: Date): Promise<void>;
  /** Of what was said until `before`, deletes what the owner heard and what is from who was not seen there after `seenSince`: words last while who said them stays. */
  forgetOld(hostId: string, before: Date, seenSince: Date): Promise<void>;
  /** Of what the owner has not heard from this speaker, keeps only the last `count` lines and those after `before`. */
  keepLastUnheard(hostId: string, speakerId: string, count: number, before: Date): Promise<void>;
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

export type NewGift = { id: string; senderId: string; recipientId: string; furnitureKey: string; note: string; sentAt: Date };
/** `signature`: in place of the sender, on a present from the game, which may also name the piece. */
export type GiftRecord = Omit<NewGift, "senderId" | "recipientId"> & {
  senderId: string | null;
  signature: string | null;
  pieceName: string | null;
  openedAt: Date | null;
};
export type GiverRecord = Pick<GiftRecord, "furnitureKey" | "senderId" | "signature" | "pieceName">;
export type OpenedGiftRecord = { recipientId: string; furnitureKey: string };

export interface GiftRepository {
  insert(gift: NewGift): Promise<void>;
  wasSent(id: string, senderId: string): Promise<boolean>;
  /** Presents this player sent after `since`, and all the ones still wrapped. */
  listSent(senderId: string, since: Date): Promise<SentGift[]>;
  /** Still wrapped first, then the last opened. */
  listByRecipient(recipientId: string, limit: number): Promise<GiftRecord[]>;
  /** Who gave the player each keepsake, once each, the first in front. */
  listGivers(recipientId: string): Promise<GiverRecord[]>;
  /** The key of what was inside; null when it was already open, or is not this player's. */
  open(id: string, recipientId: string, now: Date): Promise<string | null>;
  /** Presents of this player that were opened and they do not know yet; marks them told. */
  takeOpened(senderId: string, now: Date): Promise<OpenedGiftRecord[]>;
}

export type SocialDeps = {
  actions: NeighborActionRepository;
  favorites: FavoriteRepository;
  gifts: GiftRepository;
  letters: LetterRepository;
  speech: SpeechRepository;
  visits: VisitRepository;
};
