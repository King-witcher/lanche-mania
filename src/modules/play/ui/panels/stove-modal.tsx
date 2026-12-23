"use client";

import { findFurniture, stoveUpgradeOf, type RecipeKey } from "@/modules/catalog";
import { hasCounterFor, RecipePicker, StovePanel } from "@/modules/kitchen/client";
import type { GameSnapshot } from "../../application/snapshot";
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
  kitchen: KitchenActions;
  onShowRecipes: () => void;
  onDiscard: () => void;
  onEdit: () => void;
  /** Offers the next level of this stove. */
  onUpgrade: () => void;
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
  kitchen,
  onShowRecipes,
  onDiscard,
  onEdit,
  onUpgrade,
  onClose,
}: StoveModalProps) {
  const stove = snapshot.kitchen.stoves.find((s) => s.id === stoveId);
  if (!stove) return null;
  const furniture = findFurniture(snapshot.cafe.items.find(({ id }) => id === stoveId)?.furnitureKey ?? "");
  const stoveLevel = furniture?.stove?.level ?? 1;
  const bonus = stoveBonus(stoveLevel);
  const offerUpgrade = furniture && stoveUpgradeOf(furniture) ? onUpgrade : undefined;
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
          wantedRecipeKey={wantedRecipeKey}
          servedRecipeKeys={snapshot.progress.servedRecipeKeys}
          onChoose={(recipeKey) => void kitchen.choose(stoveId, recipeKey).then(closeOnSuccess)}
          onEditStove={onEdit}
          onUpgradeStove={offerUpgrade}
          onClose={onClose}
        />
      ) : (
        <StovePanel
          stove={stove}
          nowMs={nowMs}
          premium={snapshot.wallet.premium}
          pending={pending}
          hasCounter={stove.recipeKey !== null && hasCounterFor(snapshot.kitchen.counters, stove.recipeKey)}
          onOpenRecipes={onShowRecipes}
          onPrepStep={() => void kitchen.prepStep(stove)}
          onRush={() => void kitchen.rush(stoveId)}
          onServe={() => void kitchen.serve(stove).then(closeOnSuccess)}
          onClean={() => void kitchen.clean(stoveId).then(closeOnSuccess)}
          onDiscard={onDiscard}
          onEdit={onEdit}
          onUpgrade={offerUpgrade}
          onClose={onClose}
        />
      )}
    </Modal>
  );
}
