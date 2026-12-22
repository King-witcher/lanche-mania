import { DomainError } from "@/shared/kernel";
import { ensureValidAmount } from "../domain/amount";
import type { BalanceChangeInput, BalanceChangeResult } from "./credit";
import { getWalletView } from "./get-wallet-view";
import type { EconomyDeps } from "./ports";

/** Throws `economy.insufficient_funds` (with `{ currency, missing }`) instead of going negative. */
export async function debit(
  deps: EconomyDeps,
  input: BalanceChangeInput,
): Promise<BalanceChangeResult> {
  ensureValidAmount(input.amount);
  if (input.amount === 0) {
    const wallet = await getWalletView(deps, input.playerId);
    return { balance: wallet[input.currency] };
  }

  const balance = await deps.wallets.debit({ ...input, ref: input.ref ?? null });
  if (balance !== null) return { balance };

  // The conditional update matched nothing: find out why.
  const wallet = await getWalletView(deps, input.playerId);
  const missing = input.amount - wallet[input.currency];
  throw new DomainError("economy.insufficient_funds", undefined, {
    currency: input.currency,
    missing,
  });
}
