import { findXpBoostPack, type Price } from "@/modules/catalog";
import { DomainError } from "@/shared/kernel";
import { buyBoost } from "../domain/xp-boost";
import type { ProgressionDeps } from "./ports";

export type BuyXpBoostInput = { playerId: string; packKey: string; playerLevel: number; now: Date };

/** Today's double XP. It does NOT charge: the caller (`play`) debits the price. Needs the café lock. */
export async function buyXpBoost(
  { progress }: ProgressionDeps,
  { playerId, packKey, playerLevel, now }: BuyXpBoostInput,
): Promise<{ price: Price }> {
  const pack = findXpBoostPack(packKey);
  if (!pack) throw new DomainError("progression.unknown_boost", undefined, { packKey });

  const state = await progress.findXpBoost(playerId);
  await progress.saveXpBoost(playerId, buyBoost(state, pack, playerLevel, now));
  return { price: pack.price };
}
