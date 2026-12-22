"use client";

import { RECIPES, type Recipe, type RecipeKey } from "@/modules/catalog";
import { formatDuration } from "./format-duration";

export type RecipePickerProps = {
  playerLevel: number;
  coins: number;
  onChoose: (recipeKey: RecipeKey) => void;
  onClose: () => void;
};

export function RecipePicker({ playerLevel, coins, onChoose, onClose }: RecipePickerProps) {
  return (
    <div className="flex max-h-[80vh] w-full max-w-lg flex-col rounded-xl bg-white text-stone-800 shadow-xl">
      <header className="flex items-center justify-between border-b border-stone-200 px-4 py-3">
        <h2 className="text-lg font-semibold">Escolha uma receita</h2>
        <button
          type="button"
          onClick={onClose}
          className="rounded px-2 py-1 text-stone-500 hover:bg-stone-100"
          aria-label="Fechar"
        >
          ✕
        </button>
      </header>
      <ul className="divide-y divide-stone-100 overflow-y-auto">
        {RECIPES.map((recipe) => (
          <RecipeRow
            key={recipe.key}
            recipe={recipe}
            locked={recipe.unlockLevel > playerLevel}
            affordable={coins >= recipe.cost}
            onChoose={onChoose}
          />
        ))}
      </ul>
    </div>
  );
}

type RecipeRowProps = {
  recipe: Recipe;
  locked: boolean;
  affordable: boolean;
  onChoose: (recipeKey: RecipeKey) => void;
};

function RecipeRow({ recipe, locked, affordable, onChoose }: RecipeRowProps) {
  const disabled = locked || !affordable;
  const swatch = `#${recipe.visual.color.toString(16).padStart(6, "0")}`;

  return (
    <li className={locked ? "opacity-50" : undefined}>
      <button
        type="button"
        disabled={disabled}
        onClick={() => onChoose(recipe.key)}
        className="flex w-full items-center gap-3 px-4 py-3 text-left enabled:hover:bg-amber-50 disabled:cursor-not-allowed"
      >
        <span className="size-10 shrink-0 rounded-lg" style={{ backgroundColor: swatch }} />
        <span className="flex-1">
          <span className="block font-medium">{recipe.name}</span>
          <span className="block text-sm text-stone-500">
            {formatDuration(recipe.cookMs)} · {recipe.servings} porções · {recipe.pricePerServing}{" "}
            moedas cada
          </span>
        </span>
        <span className="text-right text-sm">
          {locked ? (
            <span className="font-medium text-stone-500">Nível {recipe.unlockLevel}</span>
          ) : (
            <span className={affordable ? "font-semibold" : "font-semibold text-red-600"}>
              {recipe.cost} moedas
            </span>
          )}
        </span>
      </button>
    </li>
  );
}
