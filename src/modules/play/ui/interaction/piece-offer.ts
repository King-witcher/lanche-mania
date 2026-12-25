import { shopKeyOf, stoveUpgradeOf, swapsOf, type Furniture, type FurnitureKind } from "@/modules/catalog";

/** How a piece already in the room changes on the spot: a stove goes up a level (GDD §4), or another model takes its place (GDD §8). */
export type PieceOffer = "upgrade" | "swap";

const KIND_NAMES: Record<FurnitureKind, string> = {
  stove: "fogão",
  counter: "balcão",
  table: "mesa",
  chair: "cadeira",
  decor: "enfeite",
  wall_decor: "enfeite",
};

export function offerLabel({ kind, stove }: Furniture, offer: PieceOffer): string {
  if (offer === "upgrade") return "Evoluir fogão";
  // Every other model cooks better than the plain one.
  return stove?.level === 0 ? "Trocar por um melhor" : `Trocar ${KIND_NAMES[kind]}`;
}

export function canOffer(piece: Furniture, offer: PieceOffer): boolean {
  return offer === "upgrade" ? stoveUpgradeOf(piece) !== undefined : swapsOf(piece).length > 0;
}

/** What to offer for this piece now. Swapping only shows up once the player has the level for some model. */
export function offersFor(piece: Furniture, playerLevel: number): PieceOffer[] {
  const offers: PieceOffer[] = [];
  if (canOffer(piece, "upgrade")) offers.push("upgrade");
  if (swapModelsOf(piece, playerLevel).length > 0) offers.push("swap");
  return offers;
}

/** Where there is room for a single one: cooking better comes before looking different. */
export const offerFor = (piece: Furniture, playerLevel: number): PieceOffer | null => offersFor(piece, playerLevel).at(0) ?? null;

/** The models that may take the place of this piece now, the newest first, as in the shop. Each comes in the colors there are to choose from. */
export function swapModelsOf(piece: Furniture, playerLevel: number): Furniture[][] {
  const unlocked = swapsOf(piece).flatMap(({ to }) => (to.unlockLevel <= playerLevel ? [to] : []));
  return [...new Set(unlocked.map(({ key }) => shopKeyOf(key)))]
    .map((modelKey) => unlocked.filter(({ key }) => shopKeyOf(key) === modelKey))
    .sort(([a], [b]) => b.unlockLevel - a.unlockLevel);
}
