/** Client-safe API of the economy module: view types, texts, formatting. */
export type { LedgerEntryView, WalletView } from "./application/views";
export type { LedgerReason } from "./domain/reasons";
export type { EconomyErrorCode } from "./domain/errors";
export { messages, ledgerReasonLabels } from "./ui/messages";
export { formatCoins } from "./ui/format";
