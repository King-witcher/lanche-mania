import { findFurniture, type Furniture, type GiftWrapping } from "@/modules/catalog";
import { type GiftView, type GiftWait, type KeepsakeView, messages } from "@/modules/social/client";
import { DAY, HOUR } from "@/shared/kernel/time";
import type { NeighborView } from "../../application/contracts/snapshot";
import { senderName } from "../letters/letter-text";

export const wrappedGifts = (gifts: readonly GiftView[]): GiftView[] => gifts.filter(({ opened }) => opened === null);

export const WRAPPING_ICONS: Record<GiftWrapping, string> = {
  plain: "gm-icon-wrapped-plain",
  golden: "gm-icon-wrapped-golden",
  pearl: "gm-icon-wrapped-pearl",
};

/** Who it is from, or how the game signed it. */
export const giverText = (gift: GiftView, neighbors: readonly NeighborView[]): string => gift.signature ?? `De ${senderName(gift, neighbors)}`;

/** What whoever gave it called this piece, or its name in the catalog. */
export const pieceNameOf = ({ key, name }: Furniture, keepsakes: readonly KeepsakeView[]): string =>
  keepsakes.find(({ furnitureKey }) => furnitureKey === key)?.name ?? name;

/** In days while it is far: the exact hour of next week helps nobody. */
function waitText(ms: number): string {
  if (ms > DAY) return `em ${Math.ceil(ms / DAY)} dias`;
  const hours = Math.ceil(ms / HOUR);
  return hours <= 1 ? "em menos de 1 hora" : `em ${hours} horas`;
}

export function giftWaitText(wait: GiftWait, name: string, nowMs: number): string {
  switch (wait.because) {
    case "still_wrapped":
      return `${name} ainda não abriu o seu último presente. Depois disso, dá para mandar outro.`;
    case "same_neighbor":
      return `${name} ganhou um presente seu há pouco. Você pode dar outro ${waitText(wait.until - nowMs)}.`;
    case "too_soon":
      return `${messages["social.gift_too_soon"]} O próximo, ${waitText(wait.until - nowMs)}.`;
  }
}

/** The notice when presents arrive, or when the player comes back to them. */
export function giftNewsText(fresh: readonly GiftView[], neighbors: readonly NeighborView[]): string | null {
  if (fresh.length === 0) return null;
  if (fresh.length > 1) return `Chegaram ${fresh.length} presentes na sua caixa de correio!`;
  const [{ signature }] = fresh;
  return signature ? `${signature} na sua caixa de correio!` : `Chegou um presente de ${senderName(fresh[0], neighbors)}!`;
}

const plural = (count: number, one: string, many: string) => (count > 0 ? [`${count} ${count === 1 ? one : many}`] : []);

/** "1 presente e 2 cartinhas novas"; empty when there is nothing new. */
export const mailText = ({ gifts, letters }: { gifts: number; letters: number }): string =>
  [...plural(gifts, "presente", "presentes"), ...plural(letters, "cartinha nova", "cartinhas novas")].join(" e ");

const listFormat = new Intl.ListFormat("pt-BR", { type: "conjunction" });
/** A plaque has little room. */
const NAMES_ON_PLAQUE = 3;

/** "Presente de Ana e Bia", from whoever gave this piece, or how the game signed it; null for a piece nobody gave. `myId`: whoever is looking. */
export function plaqueText(
  furnitureKey: string,
  keepsakes: readonly KeepsakeView[],
  { neighbors, myId }: { neighbors: readonly NeighborView[]; myId: string },
): string | null {
  const keepsake = keepsakes.find((candidate) => candidate.furnitureKey === furnitureKey);
  if (keepsake?.signature) return keepsake.signature;
  const senderIds = keepsake?.senderIds ?? [];
  if (senderIds.length === 0) return null;
  if (senderIds.every((id) => id === myId)) return "Presente seu";
  const names = senderIds.map((id) => (id === myId ? "você" : (neighbors.find((neighbor) => neighbor.id === id)?.displayName ?? "um vizinho")));
  const shown = names.slice(0, NAMES_ON_PLAQUE);
  const others = names.length - shown.length;
  return `Presente de ${listFormat.format([...shown, ...(others > 0 ? [`mais ${others}`] : [])])}`;
}

export const giftSentText = (furnitureKey: string, { displayName }: NeighborView): string =>
  `${findFurniture(furnitureKey)?.name ?? "Presente"} a caminho de ${displayName}!`;
