"use client";

import { findFurniture, POTIONS, type RecipeKey } from "@/modules/catalog";
import { hasCounterFor, RecipePicker, StovePanel } from "@/modules/kitchen/client";
import type { GameSnapshot } from "../../application/snapshot";
import { offerFor, offerLabel, type PieceOffer } from "../interaction/piece-offer";
import type { KitchenActions } from "../interaction/use-kitchen-actions";
import { hallFacts } from "../state/hall-facts";
import { Modal } from "./panel-shell";
import { stoveBonus } from "./stove-bonus";

type StoveModalProps = {
  snapshot: GameSnapshot;
  stoveId: string;
  view: "recipes" | "details";
  nowMs: number;
  pending: boolean;
  /** Dish the current mission asks for. */
  wantedRecipeKey?: RecipeKey;
  /** The one dish on the menu, in the first step of the tutorial. */
  onlyRecipeKey?: RecipeKey;
  kitchen: KitchenActions;
  onShowRecipes: () => void;
  onDiscard: () => void;
  /** Missing while the tutorial keeps the stove where it is. */
  onEdit?: () => void;
  /** Opens what there is to make this stove better. */
  onImprove: (offer: PieceOffer) => void;
  /** Opens the shop where potions are sold. */
  onBuyPotions: () => void;
  onClose: () => void;
};

/** Recipe picker for an empty stove, or the details panel (progress, rush) of a busy one. */
export function StoveModal({
  snapshot,
  stoveId,
  view,
  nowMs,
  pending,
  wantedRecipeKey,
  onlyRecipeKey,
  kitchen,
  onShowRecipes,
  onDiscard,
  onEdit,
  onImprove,
  onBuyPotions,
  onClose,
}: StoveModalProps) {
  const stove = snapshot.kitchen.stoves.find((s) => s.id === stoveId);
  if (!stove) return null;
  const furniture = findFurniture(snapshot.cafe.items.find(({ id }) => id === stoveId)?.furnitureKey ?? "");
  const stoveLevel = furniture?.stove?.level ?? 0;
  const bonus = stoveBonus(stoveLevel);
  const offer = furniture && offerFor(furniture, snapshot.progress.level);
  const improve = furniture && offer ? { label: offerLabel(furniture, offer), onClick: () => onImprove(offer) } : undefined;
  const closeOnSuccess = (ok: boolean) => ok && onClose();

  return (
    <Modal title={view === "recipes" ? "Escolha uma receita" : "Fogão"} onClose={onClose}>
      {view === "recipes" ? (
        <RecipePicker
          stoveLevel={stoveLevel}
          hint={bonus ? `Fogão nível ${stoveLevel}: ${bonus}.` : undefined}
          playerLevel={snapshot.progress.level}
          coins={snapshot.wallet.coins}
          customersPerHour={hallFacts(snapshot).usualFlow}
          roomFactor={hallFacts(snapshot).roomFactor}
          wantedRecipeKey={wantedRecipeKey}
          onlyRecipeKey={onlyRecipeKey}
          servedRecipeKeys={snapshot.progress.servedRecipeKeys}
          onChoose={(recipeKey) => void kitchen.choose(stoveId, recipeKey).then(closeOnSuccess)}
          onEditStove={onEdit}
          improveStove={improve}
          onClose={onClose}
        />
      ) : (
        <StovePanel
          stove={stove}
          nowMs={nowMs}
          premium={snapshot.wallet.premium}
          pantry={snapshot.pantry}
          pending={pending}
          hasCounter={stove.recipeKey !== null && hasCounterFor(snapshot.kitchen.counters, stove.recipeKey)}
          onOpenRecipes={onShowRecipes}
          onRush={(amount) => void kitchen.rush(stoveId, amount)}
          onPotion={(potionKey) => void kitchen.speedUp(stove, potionKey)}
          onBuyPotions={POTIONS.some(({ unlockLevel }) => unlockLevel <= snapshot.progress.level) ? onBuyPotions : undefined}
          onServe={() => void kitchen.serve(stove).then(closeOnSuccess)}
          onClean={() => void kitchen.clean(stoveId).then(closeOnSuccess)}
          onDiscard={onDiscard}
          onEdit={onEdit}
          improve={improve}
          onClose={onClose}
        />
      )}
    </Modal>
  );
}
