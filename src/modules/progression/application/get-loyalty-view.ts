import { canStamp } from "../domain/loyalty";
import type { ProgressionDeps } from "./ports";
import type { LoyaltyView } from "./views";

export async function getLoyaltyView({ progress }: ProgressionDeps, playerId: string, now: Date): Promise<LoyaltyView> {
  const state = await progress.findLoyalty(playerId);
  return { stamps: state.stamps, canStamp: canStamp(state, now) };
}
