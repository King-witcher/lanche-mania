"use client";

import { useEffect, useState } from "react";
import type { RecipeKey } from "@/modules/catalog";
import { RecipePicker } from "@/modules/kitchen/client";
import type { GameSnapshot } from "../../application/contracts/snapshot";
import { useClock } from "../clock/use-clock";
import { onlyDishAt, type TutorialStage } from "../guide/tutorial";
import { type FreeStove, freeStoves, withChosenDishes } from "../interaction/chosen-dishes";
import type { KitchenQueue } from "../interaction/use-kitchen-queue";
import { hallFacts } from "../state/hall-facts";
import { Modal } from "../kit/panel-shell";
import { eventDishesAt } from "./event-dishes";
import { stoveBonus } from "./stove-bonus";

/** Time to see the last dish leave for its stove, and for a double click not to reach the room behind. */
const LAST_LOOK_MS = 450;

type MenuModalProps = {
  snapshot: GameSnapshot;
  /** The stove the player clicked, which gets the first dish; missing when the menu comes from the toolbar. */
  stoveId?: string;
  /** Dish the current mission asks for. */
  wantedRecipeKey?: RecipeKey;
  tutorial: TutorialStage;
  cooking: Pick<KitchenQueue, "chosen" | "cook">;
  /** Missing while the tutorial keeps the stove where it is. */
  onEditStove?: () => void;
  /** How the clicked stove can get better. */
  improveStove?: { label: string; icon: string; onClick: () => void };
  onClose: () => void;
};

/**
 * The menu, open while there are stoves to fill: each dish goes to the best
 * free one. It closes by itself after the last, and after each dish of the
 * tutorial, which has something to show in the room. With no free stove when
 * it opens, it is only for reading.
 */
export function MenuModal({ snapshot, stoveId, wantedRecipeKey, tutorial, cooking, onEditStove, improveStove, onClose }: MenuModalProps) {
  /** Where the last dish went, once the player has chosen one. */
  const [last, setLast] = useState<FreeStove>();
  const clock = useClock();
  // Settled when the menu opens, like the order of its cards: if the event ends meanwhile, the server says so.
  const [eventDishes] = useState(() => eventDishesAt(clock.now()));
  // A stove is free or not at any time: no clock needed.
  const { cafe, kitchen, wallet } = withChosenDishes(snapshot, cooking.chosen, snapshot.serverNow);
  const free = freeStoves({ cafe, kitchen }, snapshot.serverNow, stoveId);
  const next = free.at(0);
  // With every stove taken, the board stays as it was until it closes.
  const target = next ?? last;
  const isClicked = target !== undefined && target.id === stoveId;
  const { usualFlow, tipFactor } = hallFacts(snapshot);

  const oneAtATime = tutorial !== "free";
  const isDone = last !== undefined && (oneAtATime ? cooking.chosen.length === 0 : !next);
  useEffect(() => {
    if (!isDone) return;
    const timer = setTimeout(onClose, LAST_LOOK_MS);
    return () => clearTimeout(timer);
  }, [isDone, onClose]);

  const choose = (recipeKey: RecipeKey) => {
    if (!next || (oneAtATime && last)) return;
    cooking.cook({ stoveId: next.id, recipeKey });
    setLast(next);
  };

  return (
    <Modal title="Cardápio" onClose={onClose}>
      <RecipePicker
        stoveLevel={target?.level ?? 0}
        playerLevel={snapshot.progress.level}
        coins={wallet.coins}
        customersPerHour={usualFlow}
        tipFactor={tipFactor}
        eventDishes={eventDishes}
        wantedRecipeKey={wantedRecipeKey}
        onlyRecipeKey={onlyDishAt(tutorial)}
        servedRecipeKeys={snapshot.progress.servedRecipeKeys}
        kitchen={kitchen}
        freeStoves={free.length}
        hint={whereTo(target, isClicked)}
        onChoose={target ? choose : undefined}
        onEditStove={isClicked ? onEditStove : undefined}
        improveStove={isClicked ? improveStove : undefined}
        onClose={onClose}
      />
    </Modal>
  );
}

/** Undefined for a plain stove, which has nothing to tell. */
function whereTo(stove: FreeStove | undefined, isClicked: boolean): string | undefined {
  if (!stove) return "Nenhum fogão livre agora. Clique num prato para ver os detalhes.";
  const bonus = stoveBonus(stove.level);
  return bonus ? `Vai para ${isClicked ? "este fogão" : "o melhor fogão livre"}, de nível ${stove.level}: ${bonus}.` : undefined;
}
