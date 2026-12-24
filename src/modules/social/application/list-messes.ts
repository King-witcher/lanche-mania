import { type Mess, type MessSpots, messesAt, oldestSlot } from "../domain/messes";
import type { SocialDeps } from "./ports";

export type ListMessesInput = { hostId: string; spots: MessSpots; now: Date };

/** What there is to clean at this café now. */
export async function listMesses({ actions }: Pick<SocialDeps, "actions">, { hostId, spots, now }: ListMessesInput): Promise<Mess[]> {
  const cleaned = await actions.listCleanedMesses(hostId, oldestSlot(now));
  return messesAt(hostId, spots, new Set(cleaned), now);
}
