import type { Currency } from "@/modules/catalog";
import { DomainError } from "@/shared/kernel";
import { ensureValidAmount } from "../domain/amount";
import type { LedgerReason } from "../domain/reasons";
import { getWalletView } from "./get-wallet-view";
import type { EconomyDeps } from "./ports";

export type BalanceChangeInput = {
  playerId: string;
  currency: Currency;
  amount: number;
  reason: LedgerReason;
  ref?: string;
  now: Date;
};

export type BalanceChangeResult = { balance: number };

export async function credit(
  deps: EconomyDeps,
  input: BalanceChangeInput,
): Promise<BalanceChangeResult> {
  ensureValidAmount(input.amount);
  if (input.amount === 0) {
    const wallet = await getWalletView(deps, input.playerId);
    return { balance: wallet[input.currency] };
  }

  const balance = await deps.wallets.credit({ ...input, ref: input.ref ?? null });
  if (balance === null) {
    throw new DomainError("economy.wallet_not_found", undefined, { playerId: input.playerId });
  }
  return { balance };
}
