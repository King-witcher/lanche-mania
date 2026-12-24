import { FORGIVING_LEVELS } from "@/modules/catalog";
import { formatCoins } from "@/modules/economy/client";
import type { SyncSummary } from "../../application/snapshot";
import { formatSigned } from "../format";
import { guestsFromSync, heldBy } from "./hall-guests";
import type { ToastInput } from "./use-toasts";

/** Customers without food the scene acts out per sync; more than this means the player was away. */
export const MAX_MISSED_PER_SYNC = 2;

const CLOSED_AS_ASKED = "A comida acabou e a lanchonete fechou, como você pediu.";
const REOPENING = "Para reabrir, sirva um prato e toque na porta.";
const CLOSING_TIP = "Dica: antes de sair, toque na porta e agende o fechamento. Com a lanchonete fechada, a nota não cai.";

/**
 * Toasts for a long absence, or for a café that closed by itself. In normal play
 * there are none: the scene shows each customer paying or leaving. Only the
 * sales the scene will not act out are listed, since the others are still going
 * to pay on screen.
 */
export function syncToasts(sync: SyncSummary, nowMs: number): ToastInput[] {
  const toasts = [...salesToasts(sync, nowMs), ...forgivenToasts(sync), ...lossToasts(sync)];
  if (sync.closedBecause === "scheduled") toasts.push({ text: CLOSED_AS_ASKED, tone: "info" });
  return toasts;
}

function salesToasts(sync: SyncSummary, nowMs: number): ToastInput[] {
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

/** Nothing was lost this time: what would have happened, and how to avoid it. */
function forgivenToasts({ customersForgiven }: SyncSummary): ToastInput[] {
  if (customersForgiven <= MAX_MISSED_PER_SYNC) return [];
  const who = `${formatCoins(customersForgiven)} ${customersForgiven === 1 ? "cliente não achou" : "clientes não acharam"} comida`;
  return [
    { text: `${who}. Você está começando, então a sua nota não caiu.`, tone: "info" },
    { text: `A partir do nível ${FORGIVING_LEVELS + 1} ela cai. Antes de sair, toque na porta e agende o fechamento.`, tone: "info" },
  ];
}

/** The loss in red, and apart from it what to do about it. */
function lossToasts({ customersMissed, starsChange, closedBecause }: SyncSummary): ToastInput[] {
  const closed = closedBecause === "reputation_limit";
  if (customersMissed <= MAX_MISSED_PER_SYNC && !closed) return [];
  const who = `${formatCoins(customersMissed)} ${customersMissed === 1 ? "cliente foi embora" : "clientes foram embora"}`;
  const why = closed ? " sem comer, e a lanchonete fechou" : ": o balcão estava vazio";
  const loss = starsChange < 0 ? ` • reputação ${formatSigned(starsChange)} ★` : "";
  const toasts: ToastInput[] = [{ text: `${who}${why}${loss}`, tone: "error" }];
  // Closed, the card of the door has the tip too.
  if (closed) toasts.push({ text: REOPENING, tone: "info" });
  else if (starsChange < 0) toasts.push({ text: CLOSING_TIP, tone: "info" });
  return toasts;
}
