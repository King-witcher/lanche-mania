import { stoveUpgradeOf, swapsOf, type Furniture } from "@/modules/catalog";

/** How a piece already in the room changes on the spot: a stove goes up a level (GDD §4); the plain one and any counter are swapped for another model. */
export type PieceOffer = "upgrade" | "swap";

export function offerLabel({ kind }: Furniture, offer: PieceOffer): string {
  if (offer === "upgrade") return "Evoluir fogão";
  return kind === "counter" ? "Trocar balcão" : "Trocar por um melhor";
}

export function canOffer(piece: Furniture, offer: PieceOffer): boolean {
  return offer === "upgrade" ? stoveUpgradeOf(piece) !== undefined : swapsOf(piece).length > 0;
}

/** What to offer for this piece now. Swapping only shows up once the player has the level for some model. */
export function offerFor(piece: Furniture, playerLevel: number): PieceOffer | null {
  if (canOffer(piece, "upgrade")) return "upgrade";
  return swapsOf(piece).some(({ to }) => to.unlockLevel <= playerLevel) ? "swap" : null;
}
