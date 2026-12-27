import type { Currency } from "@/modules/catalog";
import { DomainError } from "@/shared/kernel";
import { ensureValidAmount } from "../domain/amount";
import type { LedgerReason } from "../domain/reasons";
import type { EconomyDeps } from "./ports";

export type CreditAllInput = {
  playerId: string;
  /** Each one becomes its own ledger row, in this order. */
  credits: readonly { currency: Currency; amount: number; reason: LedgerReason; ref?: string }[];
  now: Date;
};

/** Several credits at once, for the price of one trip to the database. Zero amounts leave no ledger row. */
export async function creditAll({ wallets }: EconomyDeps, { playerId, credits, now }: CreditAllInput): Promise<void> {
  for (const { amount } of credits) ensureValidAmount(amount);
  const entries = credits.filter(({ amount }) => amount > 0).map((entry) => ({ ...entry, ref: entry.ref ?? null }));
  if (entries.length === 0) return;
  if (!(await wallets.creditAll(playerId, entries, now))) {
    throw new DomainError("economy.wallet_not_found", undefined, { playerId });
  }
}
