"use client";

import type { RecipeKey } from "@/modules/catalog";
import { RecipePicker, stoveStatusAt } from "@/modules/kitchen/client";
import type { GameSnapshot } from "../../application/snapshot";
import type { KitchenActions } from "../interaction/use-kitchen-actions";
import { Modal } from "./panel-shell";

type MenuModalProps = {
  snapshot: GameSnapshot;
  nowMs: number;
  /** Dish the current mission asks for. */
  wantedRecipeKey?: RecipeKey;
  kitchen: KitchenActions;
  onClose: () => void;
};

/** The menu opened from the toolbar: a dish goes to the first free stove. With none free, it is only for reading. */
export function MenuModal({ snapshot, nowMs, wantedRecipeKey, kitchen, onClose }: MenuModalProps) {
  const { stoves } = snapshot.kitchen;
  const free = stoves.filter((stove) => stoveStatusAt(stove, nowMs) === "empty");
  const choose = (recipeKey: RecipeKey) => void kitchen.choose(free[0].id, recipeKey).then((ok) => ok && onClose());

  return (
    <Modal title="Cardápio" onClose={onClose}>
      <RecipePicker
        playerLevel={snapshot.progress.level}
        coins={snapshot.wallet.coins}
        wantedRecipeKey={wantedRecipeKey}
        servedRecipeKeys={snapshot.progress.servedRecipeKeys}
        hint={
          free.length > 0
            ? `O prato vai para um fogão livre (${free.length} de ${stoves.length}).`
            : "Nenhum fogão livre agora. Clique num prato para ver os detalhes."
        }
        onChoose={free.length > 0 ? choose : undefined}
        onClose={onClose}
      />
    </Modal>
  );
}
