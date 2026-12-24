import type { SocialDeps } from "./ports";
import { type CorrespondenceLetterView, toCorrespondenceLetterView } from "./views";

/** Older ones stay in the database, out of sight. */
const CORRESPONDENCE_SIZE = 30;

export type ListCorrespondenceInput = { playerId: string; neighborId: string };

/** What two players wrote to each other, newest first. Letters `playerId` has not opened yet stay out: opening them is what reveals them. */
export async function listCorrespondence(
  { letters }: Pick<SocialDeps, "letters">,
  { playerId, neighborId }: ListCorrespondenceInput,
): Promise<CorrespondenceLetterView[]> {
  return (await letters.listBetween(playerId, neighborId, CORRESPONDENCE_SIZE)).map(toCorrespondenceLetterView);
}
