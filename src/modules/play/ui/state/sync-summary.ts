import { formatCoins } from "@/modules/economy/client";
import type { SyncSummary } from "../../application/snapshot";

/** Toast lines for what happened in the dining room since the last sync. */
export function syncSummaryLines(summary: SyncSummary): string[] {
  const lines: string[] = [];
  const served = summary.customersServed;
  if (summary.coinsEarned > 0 || served > 0) {
    const parts = [
      summary.coinsEarned > 0 && `+${formatCoins(summary.coinsEarned)} moedas`,
      served > 0 && `${formatCoins(served)} ${served === 1 ? "cliente atendido" : "clientes atendidos"}`,
    ].filter(Boolean);
    lines.push(parts.join(" • "));
  }
  const missed = summary.customersMissed;
  if (missed > 0) {
    lines.push(`${formatCoins(missed)} ${missed === 1 ? "cliente foi embora" : "clientes foram embora"} sem comer`);
  }
  return lines;
}
