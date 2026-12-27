import { findExpansion, type Price } from "@/modules/catalog";
import type { GameSnapshot } from "../../application/contracts/snapshot";
import { canAfford } from "../kit/afford";

export type ExpansionOffer = { tier: number; size: number; prices: readonly Price[]; affordable: boolean };

/** The next expansion once the player's level allows it, even while the money is short; the server checks both again. */
export function expansionOffer({ cafe, progress, wallet }: Pick<GameSnapshot, "cafe" | "progress" | "wallet">): ExpansionOffer | null {
  const next = findExpansion(cafe.tier + 1);
  if (!next || progress.level < next.unlockLevel) return null;
  return { tier: next.tier, size: next.size, prices: next.prices, affordable: canAfford(wallet, ...next.prices) };
}
