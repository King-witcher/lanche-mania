import type { Currency } from "@/modules/catalog";
import type { LedgerReason } from "../domain/reasons";
import type { Balances, Wallet } from "../domain/wallet";
import type { LedgerEntryView } from "./views";

export type BalanceChange = {
  playerId: string;
  currency: Currency;
  /** Always positive; the repository applies the sign. */
  amount: number;
  reason: LedgerReason;
  ref: string | null;
  now: Date;
};

/**
 * Every method that changes a balance also writes the matching ledger row
 * atomically.
 */
export interface WalletRepository {
  /** Creates the wallet (+ "start" ledger rows) unless it already exists. */
  createIfMissing(playerId: string, balances: Balances, now: Date): Promise<void>;
  find(playerId: string): Promise<Wallet | null>;
  /** Returns the new balance, or null when the wallet does not exist. */
  credit(change: BalanceChange): Promise<number | null>;
  /** Returns the new balance, or null when the wallet is missing or the balance is too low. */
  debit(change: BalanceChange): Promise<number | null>;
  /** Changes no balance, so it leaves no ledger row. */
  clearUnseenRefund(playerId: string, now: Date): Promise<void>;
  recentLedger(playerId: string, limit: number): Promise<LedgerEntryView[]>;
}

export type EconomyDeps = { wallets: WalletRepository };
