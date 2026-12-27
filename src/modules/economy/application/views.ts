import type { Currency } from "@/modules/catalog";
import type { LedgerReason } from "../domain/reasons";

export type WalletView = {
  coins: number;
  premium: number;
  /** Coins given back that the player was not told about yet: already in `coins`. */
  unseenRefund: number;
};

export type LedgerEntryView = {
  id: string;
  currency: Currency;
  /** Signed: positive = credit, negative = debit. */
  amount: number;
  balanceAfter: number;
  reason: LedgerReason;
  ref: string | null;
  /** ms epoch */
  createdAt: number;
};
