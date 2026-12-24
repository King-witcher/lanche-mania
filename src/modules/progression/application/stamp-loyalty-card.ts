import { loyaltyReward, type LevelReward } from "@/modules/catalog";
import { DomainError } from "@/shared/kernel";
import { canStamp, stampPlace, stampsKept, withReward } from "../domain/loyalty";
import type { ProgressionDeps } from "./ports";

export type StampLoyaltyCardInput = { playerId: string; playerLevel: number; now: Date };

export type StampLoyaltyCardResult = { card: number; stamp: number; reward: LevelReward };

/** Puts today's stamp on the card. It does NOT pay the reward: the caller (`play`) does. Needs the café lock. */
export async function stampLoyaltyCard(
  { progress }: ProgressionDeps,
  { playerId, playerLevel, now }: StampLoyaltyCardInput,
): Promise<StampLoyaltyCardResult> {
  const state = await progress.findLoyalty(playerId);
  if (!canStamp(state, now)) throw new DomainError("progression.already_stamped_today");

  const stamps = stampsKept(state, now) + 1;
  const place = stampPlace(stamps);
  const reward = loyaltyReward({ ...place, level: playerLevel });
  await progress.saveLoyalty(playerId, {
    stamps,
    lastStampedAt: now,
    cardRewards: withReward(state.cardRewards, place.stamp, reward),
  });
  return { ...place, reward };
}
