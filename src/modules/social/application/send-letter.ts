import { assertMailboxTakes, assertMaySend, lettersSince, normalizeLetter } from "../domain/letter";
import { assertNeighbors } from "../domain/neighbor-limits";
import { assertCanWriteLetters } from "../domain/neighbor-talk";
import type { SocialDeps } from "./ports";

/** `letterId` comes from whoever writes, one per sheet of paper: sent again after a lost answer, the letter arrives once. */
export type SendLetterInput = { letterId: string; senderId: string; senderLevel: number; recipientId: string; text: string; now: Date };

/** Puts a letter in a neighbor's mailbox. Caller holds the sender's café lock, or two at once could pass the limits. */
export async function sendLetter({ letters }: Pick<SocialDeps, "letters">, input: SendLetterInput): Promise<void> {
  const { letterId, senderId, senderLevel, recipientId, text, now } = input;
  assertCanWriteLetters(senderLevel);
  assertNeighbors(senderId, recipientId);
  const body = normalizeLetter(text);
  // Before the limits: the letter may be the very one that reached them.
  if (await letters.wasSent(letterId, senderId)) return;
  assertMaySend(await letters.countSentSince(senderId, lettersSince(now)));
  assertMailboxTakes(await letters.countUnread(senderId, recipientId));
  await letters.insert({ id: letterId, senderId, recipientId, body, sentAt: now });
}
