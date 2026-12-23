"use client";

import type { ReactNode } from "react";
import { xpPerServing, type Recipe } from "@/modules/catalog";
import { Tip } from "@/shared/tip/tip";
import { formatDuration } from "../format-duration";
import { Coins } from "./coins";
import { batchEarnings, batchLastsMs } from "./recipe-menu";

type RecipeTipProps = {
  id: string;
  recipe: Recipe;
  /** Usual flow of the hall, to tell how long the batch lasts. */
  customersPerHour: number;
  /** The card it explains. */
  anchor: HTMLElement;
  pinned: boolean;
  onClose: () => void;
};

/** What does not fit on the card of a dish. */
export function RecipeTip({ id, recipe, customersPerHour, ...tip }: RecipeTipProps) {
  const { gross, profit } = batchEarnings(recipe);
  const lastsMs = batchLastsMs(recipe, customersPerHour);

  return (
    <Tip id={id} className="w-68" {...tip}>
      <p className="gm-title text-base leading-tight">{recipe.name}</p>
      <dl className="mt-1.5">
        <Fact label="Porções">{recipe.servings}</Fact>
        <Fact label="Preço por porção">
          <Coins amount={recipe.pricePerServing} className="size-4" />
        </Fact>
        <Fact label="XP por porção">{xpPerServing(recipe)}</Fact>
        <Fact label="Vendido inteiro">
          <Coins amount={gross} className="size-4" />
        </Fact>
        <Fact label="Lucro">
          <Coins amount={profit} className="size-4" />
        </Fact>
      </dl>
      <p className="mt-2">
        <strong>Preparo:</strong> {recipe.prepSteps.join(", ").toLocaleLowerCase("pt-BR")}.
      </p>
      <p className="mt-1">
        <strong>Depois de pronto:</strong> espera {formatDuration(recipe.freshMs)} no fogão antes de estragar.
      </p>
      <p className="mt-1">
        <strong>No balcão:</strong> não estraga.
        {lastsMs !== null && ` Dura cerca de ${formatDuration(lastsMs)} no seu salão, se for o único prato à venda.`}
      </p>
    </Tip>
  );
}

function Fact({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex items-center justify-between border-b border-dashed border-[#4a2e1b]/25 py-0.5">
      <dt>{label}</dt>
      <dd className="flex font-bold tabular-nums">{children}</dd>
    </div>
  );
}
