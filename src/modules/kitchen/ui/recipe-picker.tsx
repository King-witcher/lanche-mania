"use client";

import Image from "next/image";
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
    <div className="gm-frame-chalk gm-pop relative flex max-h-[82dvh] w-full max-w-2xl flex-col">
      <h2 className="gm-ribbon gm-sign-title">Cardápio</h2>
      <button type="button" onClick={onClose} aria-label="Fechar" className="gm-icon-btn gm-sign-close">
        <span aria-hidden className="gm-icon gm-icon-close block size-10" />
      </button>
      <p className="px-2 pt-6 pb-2 text-center text-sm text-[#fff6e3]/80">Escolha o que vai para o fogão.</p>
      <ul className="overflow-y-auto px-1 pb-1">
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
  const revenue = recipe.servings * recipe.pricePerServing;

  return (
    <li className="border-t-2 border-dashed border-[#fff6e3]/20 first:border-t-0">
      <button
        type="button"
        disabled={disabled}
        onClick={() => onChoose(recipe.key)}
        className="gm-row flex w-full items-center gap-3 rounded-xl px-2 py-2.5 text-left enabled:cursor-pointer enabled:hover:bg-[#fff6e3]/12 disabled:cursor-not-allowed"
      >
        {recipe.visual.sprite ? (
          <Image
            src={recipe.visual.sprite}
            alt=""
            width={64}
            height={64}
            unoptimized
            className={`size-16 shrink-0 object-contain ${locked ? "opacity-60 grayscale" : ""}`}
          />
        ) : (
          <span className="size-16 shrink-0 rounded-xl" style={{ backgroundColor: swatch }} />
        )}
        <span className={`min-w-0 flex-1 ${locked ? "opacity-60" : ""}`}>
          <span className="gm-title block text-lg leading-tight">{recipe.name}</span>
          <span className="mt-0.5 flex flex-wrap items-center gap-x-3 text-sm font-semibold text-[#fff6e3]/90">
            <span className="inline-flex items-center gap-1">
              <span aria-hidden className="gm-icon gm-icon-clock size-5" />
              {formatDuration(recipe.cookMs)}
            </span>
            <span>
              {recipe.servings} porções a {recipe.pricePerServing} moedas
            </span>
          </span>
          <span className="block text-xs text-[#fff6e3]/75">
            Vendido inteiro: {revenue} moedas (lucro {revenue - recipe.cost}). Pronto, espera {formatDuration(recipe.freshMs)} no
            fogão; no balcão não estraga.
          </span>
        </span>
        {locked ? (
          <span className="gm-title shrink-0 text-sm text-[#fff6e3]/80">Nível {recipe.unlockLevel}</span>
        ) : (
          <span className={`gm-title inline-flex shrink-0 items-center gap-1 text-lg ${affordable ? "text-[#f8c945]" : "text-[#ff9d8a]"}`}>
            <span aria-hidden className="gm-icon gm-icon-coin size-6" />
            {recipe.cost}
            <span className="sr-only">moedas</span>
          </span>
        )}
      </button>
    </li>
  );
}
