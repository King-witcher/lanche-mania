import Image from "next/image";
import type { PointerEvent } from "react";
import type { Recipe } from "@/modules/catalog";
import { formatDuration } from "../format-duration";
import { Coins } from "./coins";
import { batchEarnings } from "./recipe-menu";
import { STYLE_BADGE } from "./recipe-styles";

type RecipeCardProps = {
  recipe: Recipe;
  locked: boolean;
  affordable: boolean;
  /** The current mission asks for this dish. */
  wanted: boolean;
  /** Served at least once before. */
  served: boolean;
  /** Id of the open tooltip, when it is about this card. */
  tipId?: string;
  tipPinned: boolean;
  /** Nothing to choose: pressing the card pins its details, even when it is locked. */
  readOnly: boolean;
  onChoose: () => void;
  onPeek: (card: HTMLElement, reason: "hover" | "focus") => void;
  onUnpeek: () => void;
  onTogglePin: (card: HTMLElement) => void;
};

/**
 * One dish of the board. The card is a button; "i" is its sibling, on top of
 * it. A card that cannot be chosen stays focusable (aria-disabled), so its
 * tooltip is within reach of the keyboard.
 */
export function RecipeCard({ recipe, locked, affordable, wanted, served, tipId, tipPinned, readOnly, ...on }: RecipeCardProps) {
  const disabled = !readOnly && (locked || !affordable);
  const tag = wanted ? "Missão" : !served && !locked ? "Novo" : null;
  const cardOf = (element: HTMLElement) => element.closest("li")!;

  return (
    <li
      className="relative flex"
      onPointerEnter={(event: PointerEvent<HTMLLIElement>) =>
        event.pointerType === "mouse" && on.onPeek(event.currentTarget, "hover")
      }
      onPointerLeave={on.onUnpeek}
    >
      <button
        type="button"
        aria-disabled={disabled}
        aria-describedby={tipId}
        data-wanted={wanted || undefined}
        data-tip-toggle={readOnly || undefined}
        onClick={readOnly ? (event) => on.onTogglePin(cardOf(event.currentTarget)) : disabled ? undefined : on.onChoose}
        onFocus={(event) => event.currentTarget.matches(":focus-visible") && on.onPeek(cardOf(event.currentTarget), "focus")}
        onBlur={on.onUnpeek}
        className="gm-board-card gm-recipe-card flex w-full flex-col items-center p-1.5 pt-8 text-center sm:p-2 sm:pt-8"
      >
        <span className={`gm-recipe-style gm-recipe-style-${recipe.style} absolute top-2 left-2`}>
          {STYLE_BADGE[recipe.style]}
        </span>
        {tag && <span className="gm-recipe-tag absolute -top-4 left-1/2 -translate-x-1/2">{tag}</span>}
        <span className={`flex w-full flex-1 flex-col items-center ${locked ? "opacity-60 grayscale" : ""}`}>
          <DishArt recipe={recipe} />
          <span className="my-1.5 flex flex-1 flex-col">
            <span className="gm-title leading-tight">{recipe.name}</span>
            {!locked && <span className="text-xs text-[#fff6e3]/75">Nível {recipe.unlockLevel}</span>}
          </span>
          <Stats recipe={recipe} />
        </span>
        <span className="mt-2 flex h-10 w-full">
          {locked ? (
            <span className="gm-title m-auto text-sm text-[#fff6e3]/80">Libera no nível {recipe.unlockLevel}</span>
          ) : (
            <span className="gm-recipe-cost" data-read-only={readOnly || undefined} data-short={!affordable || undefined}>
              <span className="text-xs">Custa</span>
              <Coins amount={recipe.cost} className="size-6" />
              {!affordable && <span className="sr-only">Moedas insuficientes</span>}
            </span>
          )}
        </span>
      </button>
      <button
        type="button"
        // The card's own focus already opens the tooltip for keyboard users.
        tabIndex={-1}
        data-tip-toggle
        aria-label={`Detalhes de ${recipe.name}`}
        aria-expanded={tipPinned}
        aria-controls={tipId}
        onClick={(event) => on.onTogglePin(cardOf(event.currentTarget))}
        className="gm-recipe-info absolute top-0 right-0"
      >
        <span aria-hidden>i</span>
      </button>
    </li>
  );
}

function DishArt({ recipe: { visual } }: { recipe: Recipe }) {
  if (!visual.sprite) {
    const swatch = `#${visual.color.toString(16).padStart(6, "0")}`;
    return <span className="size-20 rounded-xl sm:size-24" style={{ backgroundColor: swatch }} />;
  }
  return (
    <Image src={visual.sprite} alt="" width={96} height={96} unoptimized className="gm-recipe-art size-20 object-contain sm:size-24" />
  );
}

/** Time and XP on top; what the batch sells for below, apart from the cost in the footer. */
function Stats({ recipe }: { recipe: Recipe }) {
  const { gross, xp } = batchEarnings(recipe);
  return (
    <span className="flex w-full flex-col items-center gap-0.5 text-sm font-semibold">
      <span className="flex flex-wrap items-center justify-center gap-x-2 whitespace-nowrap sm:gap-x-3">
        <span className="inline-flex items-center gap-1">
          <span aria-hidden className="gm-icon gm-icon-clock size-5" />
          <span className="sr-only">Cozinha em </span>
          {formatDuration(recipe.cookMs)}
        </span>
        <span className="inline-flex items-center gap-1">
          <span aria-hidden className="gm-icon gm-icon-xp size-5" />
          {xp} XP
        </span>
      </span>
      <span className="flex flex-wrap items-center justify-center gap-x-1.5 whitespace-nowrap text-[#a9dfc6]">
        Vende por <Coins amount={gross} />
      </span>
    </span>
  );
}
