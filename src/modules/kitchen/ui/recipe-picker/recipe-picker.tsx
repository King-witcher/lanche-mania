"use client";

import { useId, useState } from "react";
import { recipeAtStove, RECIPES, type Recipe, type RecipeKey, type StoveLevel } from "@/modules/catalog";
import { useTip } from "@/shared/tip/use-tip";
import { Coins } from "./coins";
import { RecipeCard } from "./recipe-card";
import { recipeMenu, type StyleFilter } from "./recipe-menu";
import { STYLE_FILTERS } from "./recipe-styles";
import { RecipeTip } from "./recipe-tip";

export type RecipePickerProps = {
  /** Level of the stove the dish goes to: the board shows its times, servings and costs. */
  stoveLevel: StoveLevel;
  playerLevel: number;
  coins: number;
  /** Usual flow of the hall: the details of a dish tell how long a batch lasts. */
  customersPerHour: number;
  /** Dish the current mission asks for: it comes first, with a "Missão" tag. */
  wantedRecipeKey?: RecipeKey;
  /** Dishes served before; the other unlocked ones get a "Novo" tag. */
  servedRecipeKeys: readonly RecipeKey[];
  /** Without it the board is only for reading: a card shows its details instead of being chosen. */
  onChoose?: (recipeKey: RecipeKey) => void;
  /** Leaves the board to move, rotate or sell the stove it was opened from. */
  onEditStove?: () => void;
  /** Leaves the board to see how the stove it was opened from can get better. */
  improveStove?: { label: string; onClick: () => void };
  /** Takes the place of the text under "Todos", e.g. to say which stove the dish goes to. */
  hint?: string;
  onClose: () => void;
};

/** The menu board: a grid of dishes, filtered by style. Fixed height, so switching filters never moves it. */
export function RecipePicker({
  stoveLevel,
  playerLevel,
  coins,
  customersPerHour,
  wantedRecipeKey,
  servedRecipeKeys,
  onChoose,
  onEditStove,
  improveStove,
  hint,
  onClose,
}: RecipePickerProps) {
  const [filter, setFilter] = useState<StyleFilter>("all");
  const { tip, peek, unpeek, togglePin, close } = useTip<Recipe>();
  const tipId = useId();
  const recipes = recipeMenu(RECIPES.map((recipe) => recipeAtStove(recipe, stoveLevel)), { playerLevel, filter, wantedRecipeKey });
  const style = STYLE_FILTERS.find((f) => f.key === filter)!;
  const readOnly = !onChoose;

  return (
    <div className="gm-frame-chalk gm-pop relative flex h-[min(38rem,82dvh)] w-full max-w-3xl flex-col">
      <h2 className="gm-ribbon gm-sign-title">Cardápio</h2>
      <button type="button" onClick={onClose} aria-label="Fechar" className="gm-icon-btn gm-sign-close">
        <span aria-hidden className="gm-icon gm-icon-close block size-10" />
      </button>

      <div className="shrink-0 px-1 pt-6 pb-1">
        <div role="tablist" aria-label="Estilo do prato" className="flex flex-wrap sm:gap-1">
          {STYLE_FILTERS.map(({ key, label }) => (
            <button
              key={key}
              type="button"
              role="tab"
              aria-selected={key === filter}
              onClick={() => {
                setFilter(key);
                close();
              }}
              className="gm-board-tab px-2 py-1.5 text-sm whitespace-nowrap sm:px-3 sm:text-lg"
            >
              {label}
            </button>
          ))}
        </div>
        {/* Room for two lines on phones, so a longer hint does not push the grid. */}
        <div className="flex min-h-10 items-center justify-between gap-3 px-2 pt-1 sm:min-h-0">
          <p className="text-sm leading-tight text-[#fff6e3]/80">{filter === "all" && hint ? hint : style.hint}</p>
          <p className="gm-title shrink-0">
            <span className="sr-only">Seu saldo: </span>
            <Coins amount={coins} className="size-6" />
          </p>
        </div>
      </div>

      <div role="tabpanel" aria-label={style.label} className="min-h-0 flex-1 overflow-y-auto px-1 pb-1">
        {/* The top padding leaves room for the "Missão" and "Novo" tags, which hang over their card. */}
        <ul key={filter} className="grid grid-cols-2 gap-2.5 pt-4 sm:grid-cols-3 md:grid-cols-4">
          {recipes.map((recipe) => (
            <RecipeCard
              key={recipe.key}
              recipe={recipe}
              locked={recipe.unlockLevel > playerLevel}
              affordable={coins >= recipe.cost}
              wanted={recipe.key === wantedRecipeKey}
              served={servedRecipeKeys.includes(recipe.key)}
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
          <p className="py-10 text-center text-[#fff6e3]/80">Nenhum prato deste estilo ainda. Suba de nível para liberar.</p>
        )}
      </div>
      {(improveStove || onEditStove) && (
        <div className="flex shrink-0 flex-wrap items-center justify-center gap-x-2 pt-1">
          {improveStove && (
            <button type="button" onClick={improveStove.onClick} className="gm-btn gm-btn-gold text-sm">
              {improveStove.label}
            </button>
          )}
          {onEditStove && (
            <button type="button" onClick={onEditStove} className="gm-board-tab px-3 py-1 text-sm">
              Editar este fogão
            </button>
          )}
        </div>
      )}
      {tip && (
        <RecipeTip
          key={tip.item.key}
          id={tipId}
          recipe={tip.item}
          anchor={tip.anchor}
          pinned={tip.pinned}
          customersPerHour={customersPerHour}
          onClose={close}
        />
      )}
    </div>
  );
}
