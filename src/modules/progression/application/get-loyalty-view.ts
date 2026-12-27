import { canStamp, currentCard, stampsKept } from "../domain/loyalty";
import type { ProgressionDeps } from "./ports";
import type { LoyaltyView } from "./views";

export async function getLoyaltyView({ loyalty }: Pick<ProgressionDeps, "loyalty">, playerId: string, now: Date): Promise<LoyaltyView> {
  const state = await loyalty.find(playerId);
  const stamps = stampsKept(state, now);
  const view = { stamps, canStamp: canStamp(state, now), restarted: stamps < state.stamps };
  // A new card has nothing scratched yet, even while the last one is what is saved.
  return { ...view, cardRewards: state.cardRewards.slice(0, currentCard(view).filled) };
}
