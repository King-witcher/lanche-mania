import { findExpansion } from "@/modules/catalog";
import type { GameSnapshot } from "../snapshot";

type Savings = Pick<GameSnapshot, "cafe" | "wallet">;

/** Diamonds the next room asks for, on top of the coins. */
export function diamondsForNextRoom({ cafe }: Pick<Savings, "cafe">): number {
  return findExpansion(cafe.tier + 1)?.prices.find(({ currency }) => currency === "premium")?.amount ?? 0;
}

/** What is left for anything else once the next room is set aside. */
export function spareDiamonds({ cafe, wallet }: Savings): number {
  return wallet.premium - diamondsForNextRoom({ cafe });
}
