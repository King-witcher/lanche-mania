import { findKeepsake, type GiftWrapping } from "@/modules/catalog";
import type { NeighborActionKind } from "../domain/neighbor-action";
import type { Stroll } from "../domain/stroll";
import type { CorrespondenceLetterRecord, GiftRecord, GuestRecord, LetterRecord, VisitRecord } from "./ports";

/** Somebody at a host's café (or the host), and their last walk there. */
export type VisitView = Stroll & { visitorId: string; hostId: string; seenAt: number };

export const toVisitView = ({ startedAt, seenAt, ...visit }: VisitRecord): VisitView => ({
  ...visit,
  startedAt: startedAt.getTime(),
  seenAt: seenAt.getTime(),
});

/** What somebody ordered at their table moments ago. */
export type MealView = { recipeKey: string; orderedAt: number };
/** What somebody said out loud moments ago. */
export type WordsView = { text: string; saidAt: number };
export type GuestView = VisitView & { meal: MealView | null; words: WordsView | null };

export const toGuestView = ({ meal, words, ...visit }: GuestRecord): GuestView => ({
  ...toVisitView(visit),
  meal: meal && { recipeKey: meal.recipeKey, orderedAt: meal.orderedAt.getTime() },
  words: words && { text: words.text, saidAt: words.saidAt.getTime() },
});

/** What the visitor may still do, over the rolling windows. Timestamps in ms epoch. */
export type AllowanceView = {
  /** Servings the visitor may eat at neighbors (all of them) per window. */
  appetiteMax: number;
  appetiteLeft: number;
  /** When some appetite comes back (oldest order leaves the window); null when nothing is used. */
  appetiteRefillAt: number | null;
  /** Helps the visitor may give THIS host per window. */
  helpsMax: number;
  helpsLeft: number;
  /** When a help comes back; null when all are available. */
  helpsRefillAt: number | null;
  /** May give THIS host five stars now. */
  canRate: boolean;
  /** When they may again; null while they can. */
  ratingRefillAt: number | null;
};

/** Something a neighbor did at the host's café, for the host's notices. */
export type NeighborActionView = {
  visitorId: string;
  kind: NeighborActionKind;
  recipeKey: string | null;
  servings: number;
  coins: number;
  hostXp: number;
  createdAt: number;
};

/** A letter in the player's mailbox. Timestamps in ms epoch. */
export type LetterView = { id: string; senderId: string; text: string; sentAt: number; isRead: boolean };

export const toLetterView = ({ id, senderId, body, sentAt, readAt }: LetterRecord): LetterView => ({
  id,
  senderId,
  text: body,
  sentAt: sentAt.getTime(),
  isRead: readAt !== null,
});

/** A letter between the player and a neighbor, in either direction. Never says whether the other side read it. */
export type CorrespondenceLetterView = Omit<LetterView, "isRead">;

export const toCorrespondenceLetterView = ({ id, senderId, body, sentAt }: CorrespondenceLetterRecord): CorrespondenceLetterView => ({
  id,
  senderId,
  text: body,
  sentAt: sentAt.getTime(),
});

/** A present in the player's mailbox. What it is stays out of the browser until it is opened. */
export type GiftView = { id: string; senderId: string; sentAt: number; wrapping: GiftWrapping; opened: { furnitureKey: string; note: string } | null };

export const toGiftView = ({ id, senderId, furnitureKey, note, sentAt, openedAt }: GiftRecord): GiftView => ({
  id,
  senderId,
  sentAt: sentAt.getTime(),
  wrapping: findKeepsake(furnitureKey)?.wrapping ?? "plain",
  opened: openedAt && { furnitureKey, note },
});

/** Who gave a player this keepsake, for its little plaque. */
export type KeepsakeView = { furnitureKey: string; senderIds: string[] };
