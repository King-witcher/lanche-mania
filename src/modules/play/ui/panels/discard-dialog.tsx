"use client";

import { findRecipe, recipeAtStove } from "@/modules/catalog";
import { menuStars, reputationStars } from "@/modules/dining/client";
import { isDiscardable, stoveStatusAt } from "@/modules/kitchen/client";
import type { GameSnapshot } from "../../application/contracts/snapshot";
import { dishesOnCounters, servingsText } from "../../domain/servings";
import { stoveLevelIn } from "../../domain/stove-level";
import { sameContent } from "../clock/now-reader";
import { useNowValue } from "../clock/use-clock";
import { formatDecimal } from "../format";
import { cx, ui } from "../theme";
import { DialogCard, Modal } from "../kit/panel-shell";

type Food = {
  from: "stove" | "counter";
  dish: string;
  servings: number;
  /** What the café loses besides the servings. */
  warning: string | null;
};

type DiscardDialogProps = {
  snapshot: GameSnapshot;
  itemId: string;
  pending: boolean;
  onConfirm: (from: Food["from"]) => void;
  onClose: () => void;
};

/** Confirms throwing away the food on a stove or counter (GDD §4 and §5): it cannot be undone. */
export function DiscardDialog({ snapshot, itemId, pending, onConfirm, onClose }: DiscardDialogProps) {
  const food = useNowValue((nowMs) => foodOn(snapshot, itemId, nowMs), sameContent);

  return (
    <Modal title="Jogar comida fora" onClose={onClose}>
      <DialogCard title="Jogar fora" onClose={onClose}>
        {food ? (
          <>
            <p className="gm-title text-lg">Jogar fora {food.dish}?</p>
            <p className="mt-1 text-sm">
              Você perde {servingsText(food.servings)} e não recebe nada de volta. Não dá para desfazer.
            </p>
            {food.warning && <p className="mt-1 text-sm text-[#8a2a24]">{food.warning}</p>}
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

function foodOn(snapshot: GameSnapshot, itemId: string, nowMs: number): Food | null {
  const { cafe, kitchen } = snapshot;
  const stove = kitchen.stoves.find((s) => s.id === itemId);
  if (stove) {
    const recipe = stove.recipeKey ? findRecipe(stove.recipeKey) : undefined;
    if (!recipe || !isDiscardable(stoveStatusAt(stove, nowMs))) return null;
    const { servings } = recipeAtStove(recipe, stoveLevelIn(cafe, itemId));
    return { from: "stove", dish: recipe.name, servings, warning: null };
  }
  const counter = kitchen.counters.find((c) => c.id === itemId);
  const recipe = counter?.recipeKey ? findRecipe(counter.recipeKey) : undefined;
  if (!counter || !recipe) return null;
  return { from: "counter", dish: recipe.name, servings: counter.servings, warning: warningFor(snapshot, itemId) };
}

/** Nobody comes for an empty counter, and the rating follows how many different dishes there are (GDD §6). */
function warningFor({ kitchen: { counters }, dining }: GameSnapshot, counterId: string): string | null {
  const dishesLeft = dishesOnCounters({ counters: counters.filter(({ id }) => id !== counterId) });
  if (dishesLeft === 0) return "É a única comida nos balcões: ninguém vem até você servir outro prato.";
  const stars = menuStars(dishesLeft);
  if (dishesLeft === dishesOnCounters({ counters }) || stars >= reputationStars(dining.reputation)) return null;
  const menu = dishesLeft === 1 ? "Sobra 1 prato" : `Sobram ${dishesLeft} pratos diferentes`;
  return `${menu} no balcão: a nota da casa cai aos poucos até ${formatDecimal(stars)} ★.`;
}
