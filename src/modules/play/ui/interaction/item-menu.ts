import type { PlacedItemView } from "@/modules/cafe/client";
import { findFurniture, isKeepsake, isTrophy } from "@/modules/catalog";
import { isDiscardable, stoveStatusAt } from "@/modules/kitchen/client";
import type { GameSnapshot } from "../../application/contracts/snapshot";
import { sellVerb } from "../edit/sell-verb";
import { pieceNameOf } from "../gifts/gift-text";
import { offerLabel, offersFor, type PieceOffer } from "./piece-offer";

export type ItemMenuAction = PieceOffer | "discard" | "move" | "rotate" | "store" | "sell";

export type ItemMenuEntry = {
  action: ItemMenuAction;
  /** When it is not the usual one of the action. */
  icon?: ItemMenuAction;
  /** Under the icon: short. */
  label: string;
  /** The whole name, for who cannot see the piece next to it. */
  name?: string;
  disabled?: boolean;
};

export type ItemMenu = {
  title: string;
  /** What changes the piece itself, or what is on it. */
  changes: ItemMenuEntry[];
  /** Where it goes: the same for every piece, always in this order, so that each is found by its place. */
  layout: ItemMenuEntry[];
  /** It holds a dish, so it cannot leave the room (GDD §8). */
  hasFood: boolean;
};

const OFFER_LABELS: Record<PieceOffer, string> = { upgrade: "Evoluir", swap: "Trocar" };

/** What the right click offers for an item while playing: only what the click on it does not do right away. Cooking, serving and seasoning are a click. */
export function itemMenu(
  item: PlacedItemView,
  { kitchen, progress, gifts }: Pick<GameSnapshot, "kitchen" | "progress" | "gifts">,
  nowMs: number,
): ItemMenu | null {
  const furniture = findFurniture(item.furnitureKey);
  if (!furniture) return null;
  const stove = kitchen.stoves.find(({ id }) => id === item.id);
  const servings = kitchen.counters.find(({ id }) => id === item.id)?.servings ?? 0;
  const hasFood = servings > 0 || (stove !== undefined && stove.recipeKey !== null);
  const canDiscard = stove ? isDiscardable(stoveStatusAt(stove, nowMs)) : servings > 0;

  const changes: ItemMenuEntry[] = offersFor(furniture, progress.level).map((offer) => ({
    action: offer,
    label: OFFER_LABELS[offer],
    name: offerLabel(furniture, offer),
  }));
  if (canDiscard) changes.push({ action: "discard", label: "Jogar fora", name: "Jogar fora a comida" });

  const layout: ItemMenuEntry[] = [
    { action: "move", label: "Mover" },
    furniture.kind === "wall_decor" ? { action: "rotate", label: "Virar", name: "Virar para a outra parede" } : { action: "rotate", label: "Girar" },
    { action: "store", label: "Guardar", disabled: hasFood },
  ];
  if (!isTrophy(furniture.key)) layout.push({ action: "sell", icon: isKeepsake(furniture.key) ? "discard" : undefined, label: sellVerb(furniture.key), disabled: hasFood });
  return { title: pieceNameOf(furniture, gifts.keepsakes), changes, layout, hasFood };
}
