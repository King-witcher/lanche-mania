import "server-only";
import type { Db } from "@/shared/db";
import { acknowledgeRefund, type AcknowledgeRefundInput } from "./application/acknowledge-refund";
import { credit, type BalanceChangeInput } from "./application/credit";
import { creditAll, type CreditAllInput } from "./application/credit-all";
import { debit } from "./application/debit";
import { getRecentLedger } from "./application/get-recent-ledger";
import { getWalletView } from "./application/get-wallet-view";
import { openWallet, type OpenWalletInput } from "./application/open-wallet";
import type { EconomyDeps } from "./application/ports";
import { SqlWalletRepository } from "./infrastructure/sql-wallet-repository";

/** Server API of the economy module. Pass a transaction to compose with other modules. */
export function economy(db: Db) {
  return economyOver({ wallets: new SqlWalletRepository(db) });
}

/** The same API over any repository: the tests of `play` keep it in memory. */
export function economyOver(deps: EconomyDeps) {
  return {
    openWallet: (input: OpenWalletInput) => openWallet(deps, input),
    credit: (input: BalanceChangeInput) => credit(deps, input),
    creditAll: (input: CreditAllInput) => creditAll(deps, input),
    debit: (input: BalanceChangeInput) => debit(deps, input),
    acknowledgeRefund: (input: AcknowledgeRefundInput) => acknowledgeRefund(deps, input),
    getWalletView: (playerId: string) => getWalletView(deps, playerId),
    getRecentLedger: (playerId: string, limit?: number) => getRecentLedger(deps, playerId, limit),
  };
}

export type Economy = ReturnType<typeof economy>;
export type { BalanceChangeInput, BalanceChangeResult } from "./application/credit";
export type { CreditAllInput } from "./application/credit-all";
export type { OpenWalletInput } from "./application/open-wallet";
export type { EconomyDeps } from "./application/ports";
export type { LedgerEntryView, WalletView } from "./application/views";
export type { LedgerReason } from "./domain/reasons";
export type { EconomyErrorCode } from "./domain/errors";
