import type { SocialDeps } from "./ports";
import { type GiftView, toGiftView } from "./views";

/** Older ones that were already opened stay in the database, out of sight. */
const MAILBOX_SIZE = 30;

/** The presents in the player's mailbox: still wrapped first, then the last opened. */
export async function listGifts({ gifts }: Pick<SocialDeps, "gifts">, recipientId: string): Promise<GiftView[]> {
  return (await gifts.listByRecipient(recipientId, MAILBOX_SIZE)).map(toGiftView);
}
