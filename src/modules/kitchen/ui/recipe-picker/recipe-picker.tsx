"use client";

import { useId, useState } from "react";
import { findRecipe, recipeAtStove, RECIPES, type RecipeKey, type StoveLevel, withTip } from "@/modules/catalog";
import { useTip } from "@/shared/tip/use-tip";
import type { KitchenView } from "../../application/views";
import { Coins } from "./coins";
import type { EventDish } from "./event-dish";
import { FreeStoves } from "./free-stoves";
import { RecipeCard } from "./recipe-card";
import { type MenuFilter, recipeMenu } from "./recipe-menu";
import { MENU_FILTERS } from "./recipe-styles";
import { RecipeTip } from "./recipe-tip";

export type RecipePickerProps = {
  /** Level of the stove the dish goes to: the board shows its times, servings and costs. */
  stoveLevel: StoveLevel;
  playerLevel: number;
  coins: number;
  /** Usual flow of the hall: the details of a dish tell how long a batch lasts. */
  customersPerHour: number;
  /** How many times the coins and the XP of the dish each customer leaves: the board shows them with the tip. */
  tipFactor: number;
  /** Dishes of the events going on: they come on top, with their last day. */
  eventDishes: readonly EventDish[];
  /** Dish the current mission asks for: it comes first, with a "Missão" tag. */
  wantedRecipeKey?: RecipeKey;
  /** The one dish on the board, for who is cooking for the first time: no filters either. */
  onlyRecipeKey?: RecipeKey;
  /** Dishes served before; the other unlocked ones get a "Novo" tag. */
  servedRecipeKeys: readonly RecipeKey[];
  /** What is there gets a "No balcão" or a "No fogão" tag: any other dish adds to the variety. */
  kitchen: KitchenView;
  /** How many stoves still take a dish. */
  freeStoves: number;
  /** The board stays as it is, for the next dish. Without it, it is only for reading: a card shows its details instead of being chosen. */
  onChoose?: (recipeKey: RecipeKey) => void;
  /** Leaves the board to move, rotate or sell the stove it was opened from. */
  onEditStove?: () => void;
  /** Leaves the board to see how the stove it was opened from can get better. */
  improveStove?: { label: string; icon: string; onClick: () => void };
  /** Takes the place of the text under "Todos", e.g. to say which stove the dish goes to. */
  hint?: string;
  onClose: () => void;
};

/** The menu, on paper: a grid of dishes, filtered by style. */
export function RecipePicker({
  stoveLevel,
  playerLevel,
  coins,
  customersPerHour,
  tipFactor,
  eventDishes,
  wantedRecipeKey,
  onlyRecipeKey,
  servedRecipeKeys,
  kitchen,
  freeStoves,
  onChoose,
  onEditStove,
  improveStove,
  hint,
  onClose,
}: RecipePickerProps) {
  const dishesFor = (filter: MenuFilter): RecipeKey[] => {
    const presentKeys = new Set([...kitchen.counters, ...kitchen.stoves].flatMap(({ recipeKey }) => recipeKey ?? []));
    const ofEvents = eventDishes.map(({ recipe }) => recipe);
    const eventKeys = new Set(ofEvents.map(({ key }) => key));
    return recipeMenu([...ofEvents, ...RECIPES], { playerLevel, filter, presentKeys, eventKeys, wantedRecipeKey, onlyRecipeKey }).map(
      ({ key }) => key,
    );
  };
  // Which cards, and in which order, is settled when the tab opens: a dish just chosen must not bring another one under the next click.
  const [{ filter, dishes }, setTab] = useState(() => ({ filter: "all" as MenuFilter, dishes: dishesFor("all") }));
  const { tip, peek, unpeek, togglePin, close } = useTip<{ key: RecipeKey }>();
  const tipId = useId();
  // The next dish may go to a stove of another level: the numbers follow it, on the open tooltip too.
  const recipes = dishes.flatMap((key) => findRecipe(key) ?? []).map((recipe) => withTip(recipeAtStove(recipe, stoveLevel), tipFactor));
  const explained = tip && recipes.find(({ key }) => key === tip.item.key);
  const chosen = MENU_FILTERS.find((f) => f.key === filter)!;
  const eventOf = (key: RecipeKey) => eventDishes.find(({ recipe }) => recipe.key === key);
  const readOnly = !onChoose;

  return (
    <div className="gm-frame-menu gm-board gm-pop">
      <h2 className="gm-ribbon gm-sign-title">Cardápio</h2>
      <button type="button" onClick={onClose} aria-label="Fechar" className="gm-icon-btn gm-sign-close">
        <span aria-hidden className="gm-icon gm-icon-close block size-10" />
      </button>

      <div className="shrink-0 px-2 pt-5">
        {/* One row of tabs and numbers, so that on a phone the numbers end the line that the last tab starts. */}
        <div className="flex flex-wrap items-center sm:gap-1">
          <div role="tablist" aria-label="Quais pratos mostrar" className="contents">
            {MENU_FILTERS.filter(({ key }) => !onlyRecipeKey || key === "all").map(({ key, label }) => (
              <button
                key={key}
                type="button"
                role="tab"
                aria-selected={key === filter}
                onClick={() => {
                  setTab({ filter: key, dishes: dishesFor(key) });
                  close();
                }}
                className="gm-board-tab px-2 py-1.5 text-sm whitespace-nowrap sm:px-3 sm:text-lg"
              >
                {label}
              </button>
            ))}
          </div>
          <div className="gm-title ml-auto flex items-center gap-3 px-2">
            <FreeStoves free={freeStoves} total={kitchen.stoves.length} />
            <p className="flex">
              <span className="sr-only">Seu saldo: </span>
              <Coins amount={coins} className="size-6" />
            </p>
          </div>
        </div>
        {/* Room for two lines on phones, so a longer hint does not push the grid. */}
        <p className="min-h-10 px-2 py-1 text-sm leading-tight text-[#4a2e1b]/80 sm:min-h-0">
          {filter === "all" && hint ? hint : chosen.hint}
        </p>
      </div>

      <div role="tabpanel" aria-label={chosen.label} className="gm-scroll min-h-0 flex-1 px-2 pb-1">
        {/* The top padding leaves room for the tags, which hang over their card. */}
        <ul key={filter} className="grid grid-cols-2 gap-x-2.5 gap-y-5 pt-5 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
          {recipes.map((recipe) => (
            <RecipeCard
              key={recipe.key}
              recipe={recipe}
              event={eventOf(recipe.key)}
              locked={recipe.unlockLevel > playerLevel}
              affordable={coins >= recipe.cost}
              wanted={recipe.key === wantedRecipeKey}
              served={servedRecipeKeys.includes(recipe.key)}
              onStoves={kitchen.stoves.filter(({ recipeKey }) => recipeKey === recipe.key).length}
              onCounter={kitchen.counters.some(({ recipeKey }) => recipeKey === recipe.key)}
              tipId={tip?.item.key === recipe.key ? tipId : undefined}
              tipPinned={tip?.item.key === recipe.key && tip.pinned}
              readOnly={readOnly}
              onChoose={() => onChoose?.(recipe.key)}
              onPeek={(card, reason) => peek(recipe, card, reason)}
              onUnpeek={unpeek}
              onTogglePin={(card) => togglePin(recipe, card)}
            />
          ))}
        </ul>
        {recipes.length === 0 && (
          <p className="py-10 text-center text-[#4a2e1b]/80">
            {filter === "missing"
              ? "Tudo o que você sabe fazer já está no cardápio!"
              : "Nenhum prato deste estilo ainda. Suba de nível para liberar."}
          </p>
        )}
      </div>
      {(improveStove || onEditStove) && (
        <div className="flex shrink-0 flex-wrap items-center justify-center gap-x-2 py-1.5">
          {improveStove && (
            <button type="button" onClick={improveStove.onClick} className="gm-btn gm-btn-gold text-sm">
              <span aria-hidden className={`gm-icon ${improveStove.icon} size-5`} />
              {improveStove.label}
            </button>
          )}
          {onEditStove && (
            <button type="button" onClick={onEditStove} className="gm-board-tab flex items-center gap-1.5 px-3 py-1 text-sm">
              <span aria-hidden className="gm-icon gm-icon-edit size-5" />
              Editar este fogão
            </button>
          )}
        </div>
      )}
      {tip && explained && (
        <RecipeTip
          key={explained.key}
          id={tipId}
          recipe={explained}
          event={eventOf(explained.key)}
          tipFactor={tipFactor}
          anchor={tip.anchor}
          pinned={tip.pinned}
          customersPerHour={customersPerHour}
          onClose={close}
        />
      )}
    </div>
  );
}
