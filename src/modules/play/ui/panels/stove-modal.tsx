"use client";

import { POTIONS } from "@/modules/catalog";
import { hasCounterFor, isDiscardable, StovePanel, stoveStatusAt } from "@/modules/kitchen/client";
import type { GameSnapshot } from "../../application/contracts/snapshot";
import { useNow } from "../clock/use-clock";
import type { KitchenActions } from "../interaction/use-kitchen-actions";
import { ActionTile } from "../kit/action-tile";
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
  /** Its next level, and another model in its place, while there are any. */
  onUpgrade?: () => void;
  onSwap?: () => void;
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
  onUpgrade,
  onSwap,
  onBuyPotions,
  onClose,
}: StoveModalProps) {
  const nowMs = useNow();
  const stove = snapshot.kitchen.stoves.find((s) => s.id === stoveId);
  if (!stove) return null;
  const canDiscard = isDiscardable(stoveStatusAt(stove, nowMs));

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
        tools={
          (onUpgrade || onSwap || onEdit || canDiscard) && (
            <>
              {onUpgrade && <ActionTile icon="upgrade" label="Evoluir" name="Evoluir fogão" onClick={onUpgrade} />}
              {onSwap && <ActionTile icon="swap" label="Trocar" name="Trocar fogão" onClick={onSwap} />}
              {onEdit && <ActionTile icon="edit" label="Editar" name="Editar móvel" onClick={onEdit} />}
              {canDiscard && <ActionTile icon="discard" label="Jogar fora" name="Jogar fora a comida" disabled={pending} onClick={onDiscard} />}
            </>
          )
        }
        onClose={onClose}
      />
    </Modal>
  );
}
