import type { EconomyDeps } from "./ports";
import type { LedgerEntryView } from "./views";

const MAX_LIMIT = 200;

/** Newest first. */
export function getRecentLedger(
  { wallets }: EconomyDeps,
  playerId: string,
  limit = 50,
): Promise<LedgerEntryView[]> {
  const safeLimit = Math.max(1, Math.min(MAX_LIMIT, Math.floor(limit)));
  return wallets.recentLedger(playerId, safeLimit);
}
