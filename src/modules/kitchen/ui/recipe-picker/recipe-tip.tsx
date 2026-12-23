"use client";

import { useLayoutEffect, useRef, type ReactNode } from "react";
import { xpPerServing, type Recipe } from "@/modules/catalog";
import { formatDuration } from "../format-duration";
import { Coins } from "./coins";
import { placeTip } from "./place-tip";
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

/**
 * What does not fit on the card. A native popover lives in the browser's top
 * layer, so neither the scrolling board nor its frame can clip it. Mount one
 * per card (`key`): it opens on mount.
 */
export function RecipeTip({ id, recipe, customersPerHour, anchor, pinned, onClose }: RecipeTipProps) {
  const ref = useRef<HTMLDivElement>(null);
  const { gross, profit } = batchEarnings(recipe);
  const lastsMs = batchLastsMs(recipe, customersPerHour);

  useLayoutEffect(() => {
    const tip = ref.current;
    if (!tip) return;
    const place = () => {
      const size = { width: tip.offsetWidth, height: tip.offsetHeight };
      const viewport = { width: document.documentElement.clientWidth, height: window.innerHeight };
      const { left, top } = placeTip(anchor.getBoundingClientRect(), size, viewport);
      tip.style.left = `${left}px`;
      tip.style.top = `${top}px`;
    };
    if (!tip.matches(":popover-open")) tip.showPopover();
    place();
    window.addEventListener("scroll", place, { capture: true, passive: true });
    window.addEventListener("resize", place);
    return () => {
      window.removeEventListener("scroll", place, { capture: true });
      window.removeEventListener("resize", place);
    };
  }, [anchor]);

  return (
    <div
      ref={ref}
      id={id}
      role="tooltip"
      popover="manual"
      // On a phone it may cover the "i" that opened it, so a tap on it closes it too.
      onClick={onClose}
      className={`gm-recipe-tip gm-frame-wood gm-frame-thin gm-pop w-68 ${pinned ? "" : "pointer-events-none"}`}
    >
      <div className="px-1.5 py-1 text-sm">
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
      </div>
    </div>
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
