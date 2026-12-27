import type { OpenedGiftRecord, SocialDeps } from "./ports";

export type TakeOpenedGiftsInput = { senderId: string; now: Date };

/** Presents of this player opened since they last looked. Marks them told. */
export async function takeOpenedGifts({ gifts }: Pick<SocialDeps, "gifts">, { senderId, now }: TakeOpenedGiftsInput): Promise<OpenedGiftRecord[]> {
  return gifts.takeOpened(senderId, now);
}
