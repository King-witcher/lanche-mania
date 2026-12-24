"use client";

import { FORGIVING_LEVELS, findRecipe, recipeAtStove } from "@/modules/catalog";
import { isDiscardable, stoveStatusAt } from "@/modules/kitchen/client";
import type { GameSnapshot } from "../../application/snapshot";
import { servingsText } from "../../application/servings";
import { stoveLevelIn } from "../../application/stove-level";
import { cx, ui } from "../theme";
import { DialogCard, Modal } from "./panel-shell";

type Food = { from: "stove" | "counter"; dish: string; servings: number; costsReputation: boolean };

type DiscardDialogProps = {
  snapshot: GameSnapshot;
  itemId: string;
  nowMs: number;
  pending: boolean;
  onConfirm: (from: Food["from"]) => void;
  onClose: () => void;
};

/** Confirms throwing away the food on a stove or counter (GDD §4 and §5): it cannot be undone. */
export function DiscardDialog({ snapshot, itemId, nowMs, pending, onConfirm, onClose }: DiscardDialogProps) {
  const food = foodOn(snapshot, itemId, nowMs);

  return (
    <Modal title="Jogar comida fora" onClose={onClose}>
      <DialogCard title="Jogar fora" onClose={onClose}>
        {food ? (
          <>
            <p className="gm-title text-lg">Jogar fora {food.dish}?</p>
            <p className="mt-1 text-sm">
              Você perde {servingsText(food.servings)} e não recebe nada de volta. Não dá para desfazer.
            </p>
            {food.costsReputation && (
              <p className="mt-1 text-sm text-[#8a2a24]">
                É a única comida nos balcões: sem ela, os clientes vão embora e a reputação cai.
              </p>
            )}
          </>
        ) : (
          // Customers finished it, or it spoiled, while the dialog was open.
          <p className="text-sm">Não há mais nada para jogar fora aqui.</p>
        )}
        <div className="mt-4 flex justify-end gap-2">
          <button type="button" onClick={onClose} autoFocus className={cx(ui.button, ui.wood)}>
            {food ? "Cancelar" : "Fechar"}
          </button>
          {food && (
            <button
              type="button"
              onClick={() => onConfirm(food.from)}
              disabled={pending}
              className={cx(ui.button, ui.danger)}
            >
              Jogar fora
            </button>
          )}
        </div>
      </DialogCard>
    </Modal>
  );
}

function foodOn({ cafe, kitchen, dining, progress }: GameSnapshot, itemId: string, nowMs: number): Food | null {
  const stove = kitchen.stoves.find((s) => s.id === itemId);
  if (stove) {
    const recipe = stove.recipeKey ? findRecipe(stove.recipeKey) : undefined;
    if (!recipe || !isDiscardable(stoveStatusAt(stove, nowMs))) return null;
    const { servings } = recipeAtStove(recipe, stoveLevelIn(cafe, itemId));
    return { from: "stove", dish: recipe.name, servings, costsReputation: false };
  }
  const counter = kitchen.counters.find((c) => c.id === itemId);
  const recipe = counter?.recipeKey ? findRecipe(counter.recipeKey) : undefined;
  if (!counter || !recipe) return null;
  const { isOpen, closesWhenEmpty } = dining.opening;
  const lastOnCounters = kitchen.counters.every((c) => c.id === itemId || c.servings === 0);
  const costsReputation = lastOnCounters && isOpen && !closesWhenEmpty && progress.level > FORGIVING_LEVELS;
  return { from: "counter", dish: recipe.name, servings: counter.servings, costsReputation };
}
