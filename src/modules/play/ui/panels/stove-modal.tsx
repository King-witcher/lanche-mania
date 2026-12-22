"use client";

import { hasCounterFor, RecipePicker, StovePanel } from "@/modules/kitchen/client";
import type { GameSnapshot } from "../../application/snapshot";
import type { KitchenActions } from "../interaction/use-kitchen-actions";
import { Modal } from "./panel-shell";

type StoveModalProps = {
  snapshot: GameSnapshot;
  stoveId: string;
  view: "recipes" | "details";
  nowMs: number;
  pending: boolean;
  kitchen: KitchenActions;
  onShowRecipes: () => void;
  onDiscard: () => void;
  onClose: () => void;
};

/** Recipe picker for an empty stove, or the details panel (progress, rush) of a busy one. */
export function StoveModal({
  snapshot,
  stoveId,
  view,
  nowMs,
  pending,
  kitchen,
  onShowRecipes,
  onDiscard,
  onClose,
}: StoveModalProps) {
  const stove = snapshot.kitchen.stoves.find((s) => s.id === stoveId);
  if (!stove) return null;
  const closeOnSuccess = (ok: boolean) => ok && onClose();

  return (
    <Modal title={view === "recipes" ? "Escolha uma receita" : "Fogão"} onClose={onClose}>
      {view === "recipes" ? (
        <RecipePicker
          playerLevel={snapshot.progress.level}
          coins={snapshot.wallet.coins}
          onChoose={(recipeKey) => void kitchen.choose(stoveId, recipeKey).then(closeOnSuccess)}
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
          onClose={onClose}
        />
      )}
    </Modal>
  );
}
