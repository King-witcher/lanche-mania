"use client";

import { POTIONS } from "@/modules/catalog";
import { hasCounterFor, StovePanel } from "@/modules/kitchen/client";
import type { GameSnapshot } from "../../application/snapshot";
import type { KitchenActions } from "../interaction/use-kitchen-actions";
import { Modal } from "./panel-shell";

type StoveModalProps = {
  snapshot: GameSnapshot;
  stoveId: string;
  nowMs: number;
  pending: boolean;
  kitchen: KitchenActions;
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
  nowMs,
  pending,
  kitchen,
  onShowRecipes,
  onDiscard,
  onEdit,
  improve,
  onBuyPotions,
  onClose,
}: StoveModalProps) {
  const stove = snapshot.kitchen.stoves.find((s) => s.id === stoveId);
  if (!stove) return null;
  const closeOnSuccess = (ok: boolean) => ok && onClose();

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
        onServe={() => void kitchen.serve(stove).then(closeOnSuccess)}
        onClean={() => void kitchen.clean(stoveId).then(closeOnSuccess)}
        onDiscard={onDiscard}
        onEdit={onEdit}
        improve={improve}
        onClose={onClose}
      />
    </Modal>
  );
}
