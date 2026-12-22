import { REPUTATION_PER_STAR } from "@/modules/dining/client";
import { formatCoins } from "@/modules/economy/client";
import type { SyncSummary } from "../../application/snapshot";
import { formatSigned } from "../format";
import { guestsFromSync, heldBy } from "./hall-guests";

/** Customers without food the scene acts out per sync; more than this means the player was away. */
export const MAX_MISSED_PER_SYNC = 2;

/**
 * Toast lines for a long absence. In normal play there are none: the scene
 * shows each customer paying or leaving. Only the sales the scene will not act
 * out are listed, since the others are still going to pay on screen.
 */
export function awaySummaryLines(sync: SyncSummary, nowMs: number): string[] {
  const guests = guestsFromSync(sync, nowMs);
  const held = heldBy(guests);
  const served = sync.customersServed - guests.length;
  const missed = sync.customersMissed;
  const lines: string[] = [];
  if (served > 0) {
    lines.push(
      [
        `Enquanto você estava fora: ${formatCoins(served)} ${served === 1 ? "cliente comeu" : "clientes comeram"}`,
        `+${formatCoins(sync.coinsEarned - held.coins)} moedas`,
        `+${formatCoins(sync.xpEarned - held.xp)} XP`,
      ].join(" • "),
    );
  }
  if (missed > MAX_MISSED_PER_SYNC) {
    const stars = Math.round((sync.reputationChange / REPUTATION_PER_STAR) * 10) / 10;
    const text = `${formatCoins(missed)} clientes foram embora: o balcão estava vazio`;
    lines.push(stars < 0 ? `${text} • reputação ${formatSigned(stars)} ★` : text);
  }
  return lines;
}
