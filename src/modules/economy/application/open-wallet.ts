import { ensureValidAmount } from "../domain/amount";
import type { EconomyDeps } from "./ports";

export type OpenWalletInput = { playerId: string; coins: number; premium: number; now: Date };

/** Idempotent: opening an existing wallet keeps its balances untouched. */
export async function openWallet({ wallets }: EconomyDeps, input: OpenWalletInput): Promise<void> {
  ensureValidAmount(input.coins);
  ensureValidAmount(input.premium);
  await wallets.createIfMissing(
    input.playerId,
    { coins: input.coins, premium: input.premium },
    input.now,
  );
}
