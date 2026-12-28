import Image from "next/image";
import type { PointerEvent } from "react";
import type { Recipe } from "@/modules/catalog";
import { formatDuration } from "../format-duration";
import { Coins } from "./coins";
import type { EventDish } from "./event-dish";
import { batchEarnings } from "./recipe-menu";
import { STYLE_BADGE } from "./recipe-styles";

type RecipeCardProps = {
  recipe: Recipe;
  /** When it is only there for some days. */
  event?: Pick<EventDish, "icon" | "until">;
  locked: boolean;
  affordable: boolean;
  /** The current mission asks for this dish. */
  wanted: boolean;
  /** Served at least once before. */
  served: boolean;
  /** How many stoves have it now. */
  onStoves: number;
  onCounter: boolean;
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
 * What stands out about a dish, over its card; at most one, in this order. The stoves come first: it is what answers
 * the click that chose the dish. The gold of a card the mission wants stays.
 */
function tagOf({ locked, wanted, served, onStoves, onCounter }: RecipeCardProps): { text: string; tone: string } | null {
  if (onStoves > 0) return { text: onStoves > 1 ? `No fogão ×${onStoves}` : "No fogão", tone: "bg-[#f3dfba]" };
  if (wanted) return { text: "Missão", tone: "" };
  if (!served && !locked) return { text: "Novo", tone: "gm-tag-new" };
  return onCounter ? { text: "No balcão", tone: "bg-[#f3dfba]" } : null;
}

/**
 * One dish of the board. The card is a button; "i" is its sibling, on top of
 * it. A card that cannot be chosen stays focusable (aria-disabled), so its
 * tooltip is within reach of the keyboard.
 */
export function RecipeCard(props: RecipeCardProps) {
  const { recipe, event, locked, affordable, wanted, tipId, tipPinned, readOnly, ...on } = props;
  const disabled = !readOnly && (locked || !affordable);
  const tag = tagOf(props);
  const cardOf = (element: HTMLElement) => element.closest("li")!;

  return (
    <li
      className="relative flex"
      onPointerEnter={(event: PointerEvent<HTMLLIElement>) => event.pointerType === "mouse" && on.onPeek(event.currentTarget, "hover")}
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
        className="gm-board-card gm-recipe-card flex w-full flex-col items-center p-1.5 pt-6 text-center sm:p-2 sm:pt-6"
      >
        <span className={`gm-tag gm-recipe-style-${recipe.style} absolute top-2 left-2`}>{STYLE_BADGE[recipe.style]}</span>
        {tag && (
          // The key makes it pop again at each dish that goes to a stove.
          <span key={tag.text} className={`gm-tag gm-recipe-tag gm-pop ${tag.tone} absolute -top-5 left-1/2 -translate-x-1/2`}>
            {tag.text}
          </span>
        )}
        <span className={`flex w-full flex-1 flex-col items-center ${locked ? "opacity-60 grayscale" : ""}`}>
          <DishArt recipe={recipe} />
          <span className="my-1.5 flex flex-1 flex-col">
            <span className="gm-title leading-tight">{recipe.name}</span>
            {event ? (
              <span className="inline-flex items-center justify-center gap-1 text-xs font-bold text-[#a33a1f]">
                <span aria-hidden className={`gm-icon ${event.icon} size-4`} />
                Até {event.until}
              </span>
            ) : (
              !locked && <span className="text-xs text-[#4a2e1b]/75">Nível {recipe.unlockLevel}</span>
            )}
          </span>
          <Stats recipe={recipe} />
        </span>
        <span className="mt-2 flex h-10 w-full">
          {locked ? (
            <span className="gm-title m-auto text-sm text-[#4a2e1b]/80">Libera no nível {recipe.unlockLevel}</span>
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
        className="gm-info absolute top-0 right-0"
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

/** Time and XP on top; what is left after the cost below, so nobody has to do the math to choose. */
function Stats({ recipe }: { recipe: Recipe }) {
  const { profit, xp } = batchEarnings(recipe);
  return (
    <span className="flex w-full flex-col items-center gap-0.5 text-sm font-semibold">
      <span className="flex flex-wrap items-center justify-center gap-x-2 whitespace-nowrap">
        <span className="inline-flex items-center gap-1">
          <span aria-hidden className="gm-icon gm-icon-clock size-5" />
          <span className="sr-only">Cozinha em </span>
          {formatDuration(recipe.cookMs)}
        </span>
        <span className="inline-flex items-center gap-1">
          <span aria-hidden className="gm-icon gm-icon-xp size-5" />
          {xp.toLocaleString("pt-BR")} XP
        </span>
      </span>
      <span className="flex flex-wrap items-center justify-center gap-x-1.5 whitespace-nowrap text-[#1f7a55]">
        Lucro <Coins amount={profit} />
      </span>
    </span>
  );
}
