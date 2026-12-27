import { DomainError } from "@/shared/kernel";
import type { EconomyDeps } from "./ports";
import type { WalletView } from "./views";

export async function getWalletView({ wallets }: EconomyDeps, playerId: string): Promise<WalletView> {
  const wallet = await wallets.find(playerId);
  if (!wallet) throw new DomainError("economy.wallet_not_found", undefined, { playerId });
  return wallet;
}
