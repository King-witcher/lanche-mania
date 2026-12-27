import { formatCoins } from "@/modules/economy/client";
import type { SyncSummary } from "../../application/contracts/snapshot";
import { guestsFromSync, heldBy } from "./hall-guests";
import type { ToastInput } from "./use-toasts";

/**
 * Toast for a long absence. In normal play there is none: the scene shows each
 * customer paying. Only the sales the scene will not act out are listed, since
 * the others are still going to pay on screen.
 */
export function syncToasts(sync: SyncSummary, nowMs: number): ToastInput[] {
  const guests = guestsFromSync(sync, nowMs);
  const held = heldBy(guests);
  const served = sync.customersServed - guests.length;
  if (served <= 0) return [];
  const text = [
    `Enquanto você estava fora: ${formatCoins(served)} ${served === 1 ? "cliente comeu" : "clientes comeram"}`,
    `+${formatCoins(sync.coinsEarned - held.coins)} moedas`,
    `+${formatCoins(sync.xpEarned - held.xp)} XP`,
  ].join(" • ");
  return [{ text, tone: "success" }];
}
