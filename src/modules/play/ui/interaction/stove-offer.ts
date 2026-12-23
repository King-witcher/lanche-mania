import { stoveSwapsOf, stoveUpgradeOf, type Furniture } from "@/modules/catalog";

/** How a stove gets better (GDD §4): the plain one is swapped for another model, the others go up a level. */
export type StoveOffer = "upgrade" | "swap";

export const OFFER_LABEL: Record<StoveOffer, string> = { upgrade: "Evoluir fogão", swap: "Trocar por um melhor" };

export function canOffer(stove: Furniture, offer: StoveOffer): boolean {
  return offer === "upgrade" ? stoveUpgradeOf(stove) !== undefined : stoveSwapsOf(stove).length > 0;
}

/** What to offer for this piece now. Swapping only shows up once the player has the level for some model. */
export function stoveOfferFor(furniture: Furniture, playerLevel: number): StoveOffer | null {
  if (canOffer(furniture, "upgrade")) return "upgrade";
  return stoveSwapsOf(furniture).some(({ to }) => to.unlockLevel <= playerLevel) ? "swap" : null;
}
