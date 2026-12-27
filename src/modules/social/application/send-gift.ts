import type { Keepsake } from "@/modules/catalog";
import { assertMayGive, giftsSince, requireKeepsake } from "../domain/gift";
import { normalizeNote } from "../domain/letter";
import { assertNeighbors } from "../domain/neighbor-limits";
import { assertCanWriteLetters } from "../domain/neighbor-talk";
import type { SocialDeps } from "./ports";

/** `giftId` comes from whoever gives, one per present: sent again after a lost answer, it arrives (and is paid) once. */
export type SendGiftInput = {
  giftId: string;
  senderId: string;
  senderLevel: number;
  recipientId: string;
  furnitureKey: string;
  note: string;
  now: Date;
};

/**
 * Leaves a wrapped present in a neighbor's mailbox. Answers what it is, for the caller to charge,
 * or null when it had already been sent. Caller holds the sender's café lock, or two at once could pass the limits.
 */
export async function sendGift({ gifts }: Pick<SocialDeps, "gifts">, input: SendGiftInput): Promise<Keepsake | null> {
  const { giftId, senderId, senderLevel, recipientId, furnitureKey, now } = input;
  assertCanWriteLetters(senderLevel);
  assertNeighbors(senderId, recipientId);
  const keepsake = requireKeepsake(furnitureKey, senderLevel);
  const note = normalizeNote(input.note);
  // Before the limits: the present may be the very one that reached them.
  if (await gifts.wasSent(giftId, senderId)) return null;
  assertMayGive(await gifts.listSent(senderId, giftsSince(now)), recipientId, now.getTime());
  await gifts.insert({ id: giftId, senderId, recipientId, furnitureKey, note, sentAt: now });
  return keepsake;
}
