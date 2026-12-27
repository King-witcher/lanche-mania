import type { PlacedItemView } from "@/modules/cafe/client";
import { findFurniture, isTrophy } from "@/modules/catalog";
import { hasCounterFor, isDiscardable, stoveStatusAt } from "@/modules/kitchen/client";
import type { GameSnapshot } from "../../application/contracts/snapshot";
import { sellVerb } from "../edit/sell-verb";
import { pieceNameOf } from "../gifts/gift-text";
import { suppliesIn, supplyTargets } from "./supply-targets";
import { offerLabel, offersFor, type PieceOffer } from "./piece-offer";

export type ItemMenuAction =
  | "recipes"
  | "details"
  | "serve"
  | "clean"
  | "season"
  | PieceOffer
  | "discard"
  | "edit"
  | "move"
  | "rotate"
  | "store"
  | "sell";

export type ItemMenuEntry = { action: ItemMenuAction; label: string; disabled?: boolean };

export type ItemMenu = {
  title: string;
  entries: ItemMenuEntry[];
  /** It holds a dish, so it cannot leave the room (GDD §8). */
  hasFood: boolean;
};

/** What the right click offers for an item while playing: first what it is for, then what to do with the piece. */
export function itemMenu(
  item: PlacedItemView,
  { kitchen, pantry, progress, gifts }: Pick<GameSnapshot, "kitchen" | "pantry" | "progress" | "gifts">,
  nowMs: number,
  /** The tutorial keeps the first pieces where they are. */
  canEdit = true,
): ItemMenu | null {
  const furniture = findFurniture(item.furnitureKey);
  if (!furniture) return null;
  const title = pieceNameOf(furniture, gifts.keepsakes);
  const stove = kitchen.stoves.find(({ id }) => id === item.id);
  const servings = kitchen.counters.find(({ id }) => id === item.id)?.servings ?? 0;
  const hasFood = servings > 0 || (stove !== undefined && stove.recipeKey !== null);
  const offers = canEdit ? offersFor(furniture, progress.level) : [];
  const offerEntries: ItemMenuEntry[] = offers.map((offer) => ({ action: offer, label: offerLabel(furniture, offer) }));

  const entries: ItemMenuEntry[] = [];
  if (stove) {
    const status = stoveStatusAt(stove, nowMs);
    if (status === "empty") entries.push({ action: "recipes", label: "Escolher receita" });
    if (status === "cooking") entries.push({ action: "details", label: "Ver o prato" });
    if (status === "ready") {
      const disabled = !stove.recipeKey || !hasCounterFor(kitchen.counters, stove.recipeKey);
      entries.push({ action: "serve", label: disabled ? "Sem balcão livre" : "Servir no balcão", disabled });
    }
    if (status === "spoiled") entries.push({ action: "clean", label: "Limpar fogão" });
    entries.push(...offerEntries);
    if (isDiscardable(status)) entries.push({ action: "discard", label: "Jogar comida fora" });
  } else {
    const canSeason = servings > 0 && suppliesIn(pantry).some((supply) => item.id in supplyTargets(supply, kitchen, nowMs));
    if (canSeason) entries.push({ action: "season", label: "Temperar" });
    entries.push(...offerEntries);
    if (servings > 0) entries.push({ action: "discard", label: "Jogar comida fora" });
  }

  if (!canEdit) return entries.length > 0 ? { title, entries, hasFood: false } : null;
  entries.push(
    { action: "edit", label: "Editar móvel" },
    { action: "move", label: "Mover" },
    { action: "rotate", label: furniture.kind === "wall_decor" ? "Trocar de parede" : "Girar" },
    { action: "store", label: "Guardar", disabled: hasFood },
  );
  if (!isTrophy(furniture.key)) entries.push({ action: "sell", label: sellVerb(furniture.key), disabled: hasFood });
  return { title, entries, hasFood };
}
