"use client";

import { POTIONS } from "@/modules/catalog";
import { hasCounterFor, StovePanel } from "@/modules/kitchen/client";
import type { GameSnapshot } from "../../application/contracts/snapshot";
import { useNow } from "../clock/use-clock";
import type { KitchenActions } from "../interaction/use-kitchen-actions";
import { Modal } from "../kit/panel-shell";

type StoveModalProps = {
  snapshot: GameSnapshot;
  stoveId: string;
  pending: boolean;
  kitchen: KitchenActions;
  /** Serves the ready dish, or cleans the spoiled one. */
  onEmpty: () => void;
  onShowRecipes: () => void;
  onDiscard: () => void;
  /** Missing while the tutorial keeps the stove where it is. */
  onEdit?: () => void;
  /** How this stove can get better. */
  improve?: { label: string; onClick: () => void };
  /** Opens the shop where potions are sold. */
  onBuyPotions: () => void;
  onClose: () => void;
};

/** The details of a busy stove: progress, rush, potions. */
export function StoveModal({
  snapshot,
  stoveId,
  pending,
  kitchen,
  onEmpty,
  onShowRecipes,
  onDiscard,
  onEdit,
  improve,
  onBuyPotions,
  onClose,
}: StoveModalProps) {
  const nowMs = useNow();
  const stove = snapshot.kitchen.stoves.find((s) => s.id === stoveId);
  if (!stove) return null;

  return (
    <Modal title="Fogão" onClose={onClose}>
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
        onServe={onEmpty}
        onClean={onEmpty}
        onDiscard={onDiscard}
        onEdit={onEdit}
        improve={improve}
        onClose={onClose}
      />
    </Modal>
  );
}
