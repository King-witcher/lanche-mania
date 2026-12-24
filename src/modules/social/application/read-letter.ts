import type { SocialDeps } from "./ports";

export type ReadLetterInput = { letterId: string; playerId: string; now: Date };

/** Does nothing when the letter was already read, or is not in this player's mailbox. */
export async function readLetter({ letters }: Pick<SocialDeps, "letters">, { letterId, playerId, now }: ReadLetterInput): Promise<void> {
  await letters.markRead(letterId, playerId, now);
}
