"use client";

import type { RecipeKey } from "@/modules/catalog";
import { RecipePicker, stoveStatusAt } from "@/modules/kitchen/client";
import type { GameSnapshot } from "../../application/snapshot";
import { stoveLevelIn } from "../../application/stove-level";
import type { KitchenActions } from "../interaction/use-kitchen-actions";
import { hallFacts } from "../state/hall-facts";
import { Modal } from "./panel-shell";
import { stoveBonus } from "./stove-bonus";

type MenuModalProps = {
  snapshot: GameSnapshot;
  nowMs: number;
  /** Dish the current mission asks for. */
  wantedRecipeKey?: RecipeKey;
  /** The one dish on the menu, in the first step of the tutorial. */
  onlyRecipeKey?: RecipeKey;
  kitchen: KitchenActions;
  onClose: () => void;
};

/** The menu opened from the toolbar: a dish goes to the best free stove. With none free, it is only for reading. */
export function MenuModal({ snapshot, nowMs, wantedRecipeKey, onlyRecipeKey, kitchen, onClose }: MenuModalProps) {
  const { stoves } = snapshot.kitchen;
  const free = stoves
    .filter((stove) => stoveStatusAt(stove, nowMs) === "empty")
    .map(({ id }) => ({ id, level: stoveLevelIn(snapshot.cafe, id) }))
    .sort((a, b) => b.level - a.level);
  const stoveLevel = free[0]?.level ?? 0;
  const bonus = stoveBonus(stoveLevel);
  const choose = (recipeKey: RecipeKey) => void kitchen.choose(free[0].id, recipeKey).then((ok) => ok && onClose());

  return (
    <Modal title="Cardápio" onClose={onClose}>
      <RecipePicker
        stoveLevel={stoveLevel}
        playerLevel={snapshot.progress.level}
        coins={snapshot.wallet.coins}
        customersPerHour={hallFacts(snapshot).usualFlow}
        decorFactor={hallFacts(snapshot).decorFactor}
        wantedRecipeKey={wantedRecipeKey}
        onlyRecipeKey={onlyRecipeKey}
        servedRecipeKeys={snapshot.progress.servedRecipeKeys}
        hint={
          free.length > 0
            ? `O prato vai para um fogão livre (${free.length} de ${stoves.length})${bonus ? `, o de nível ${stoveLevel}: ${bonus}` : ""}.`
            : "Nenhum fogão livre agora. Clique num prato para ver os detalhes."
        }
        onChoose={free.length > 0 ? choose : undefined}
        onClose={onClose}
      />
    </Modal>
  );
}
