import type { SocialDeps } from "./ports";
import { type LetterView, toLetterView } from "./views";

/** Older ones that were already read stay in the database, out of sight. */
const MAILBOX_SIZE = 30;

/** What is in the player's mailbox: unread letters first, then the newest. */
export async function listLetters({ letters }: Pick<SocialDeps, "letters">, recipientId: string): Promise<LetterView[]> {
  return (await letters.listByRecipient(recipientId, MAILBOX_SIZE)).map(toLetterView);
}
