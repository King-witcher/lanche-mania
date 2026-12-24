"use client";

import Image from "next/image";
import { findFurniture, findRecipe } from "@/modules/catalog";
import { formatCoins } from "@/modules/economy/client";
import { type CounterView, counterWorth, SeasoningRow, seasoningOn } from "@/modules/kitchen/client";
import type { GameSnapshot } from "../../application/snapshot";
import { type SeasonAmount, useSeasonAmount } from "../interaction/use-season-amount";
import { formatFactor } from "../format";
import { foodLastsText, hallFacts } from "../state/hall-facts";
import { cx, ui } from "../theme";
import { CurrencyIcon, PriceTag } from "./currency";
import { ExplainRow } from "./explain/explain-parts";

type CounterNumbersProps = { snapshot: GameSnapshot; counter: CounterView };

/** A counter in numbers: its servings, the seasoned ones, what it all pays and how long the food of the café lasts. */
export function CounterNumbers({ snapshot, counter }: CounterNumbersProps) {
  const dish = counter.recipeKey ? findRecipe(counter.recipeKey) : undefined;
  if (!dish || counter.servings === 0) {
    const item = snapshot.cafe.items.find(({ id }) => id === counter.id);
    return (
      <>
        <p className="gm-title text-base leading-tight">{item && findFurniture(item.furnitureKey)?.name}</p>
        <p className="font-semibold">Vazio</p>
      </>
    );
  }
  const seasoned = seasoningOn(counter);
  const { foodLastsMs, roomFactor } = hallFacts(snapshot);
  return (
    <>
      <p className="gm-title text-base leading-tight">{dish.name}</p>
      <ExplainRow
        icon={<Art src={dish.visual.sprite} />}
        name="Porções"
        amount={formatCoins(counter.servings)}
        value={<PriceTag currency="coins" amount={counter.pricePerServing} />}
      />
      {seasoned && (
        <ExplainRow
          icon={<Art src={seasoned.seasoning.visual.sprite} />}
          name={`Porções com ${seasoned.seasoning.name}`}
          amount={formatCoins(counter.seasonedServings)}
          value={<span className="font-bold text-[#1f7a55]">+{seasoned.bonus}</span>}
        />
      )}
      {formatFactor(roomFactor) !== formatFactor(1) && (
        <ExplainRow
          icon={<span className="gm-icon gm-icon-beauty size-6" />}
          name="Quanto a sala faz cada cliente pagar"
          amount={snapshot.cafe.comfortLevel > 0 ? "Decoração e conforto" : "Decoração"}
          value={`× ${formatFactor(roomFactor)}`}
        />
      )}
      <ExplainRow
        icon={<CurrencyIcon currency="coins" className="size-6" />}
        name="Quanto este balcão rende"
        amount="Rende"
        value={formatCoins(counterWorth(counter, roomFactor))}
        strong
      />
      {foodLastsMs !== null && (
        <ExplainRow
          icon={<span className="gm-icon gm-icon-clock size-6" />}
          name="Quanto a comida de todos os balcões dura"
          amount="Balcões duram"
          value={foodLastsText(foodLastsMs)}
        />
      )}
    </>
  );
}

const Art = ({ src }: { src?: string }) =>
  src && <Image src={src} alt="" width={24} height={24} unoptimized className="size-6 object-contain" />;

type CounterCardProps = CounterNumbersProps & {
  pending: boolean;
  /** Seasons as many servings as the player last chose for a click. */
  onSeason: (seasoningKey: string, amount: SeasonAmount) => void;
  onEdit?: () => void;
  /** Missing until the player has the level for another model. */
  onSwap?: () => void;
  /** Asks to throw away the servings on this counter; the screen confirms first. */
  onDiscard: () => void;
};

/** Next to a clicked counter with food: the numbers the mouse already showed, and what can be done. */
export function CounterCard({ snapshot, counter, pending, onSeason, onEdit, onSwap, onDiscard }: CounterCardProps) {
  const { amount } = useSeasonAmount();
  return (
    <div role="status" className={cx(ui.tip, "pointer-events-auto w-68 p-1.5 text-sm")}>
      <CounterNumbers snapshot={snapshot} counter={counter} />
      <SeasoningRow counter={counter} pantry={snapshot.pantry} amount={amount} pending={pending} onSeason={(key) => onSeason(key, amount)} />
      <div className="mt-1.5 flex gap-1.5">
        {onEdit && (
          <button type="button" onClick={onEdit} aria-label="Editar móvel" className={cx(ui.button, ui.wood, "flex-1 px-1!")}>
            Editar
          </button>
        )}
        {onSwap && (
          <button type="button" onClick={onSwap} aria-label="Trocar balcão" className={cx(ui.button, ui.wood, "flex-1 px-1!")}>
            Trocar
          </button>
        )}
        <button type="button" onClick={onDiscard} aria-label="Jogar comida fora" className={cx(ui.button, ui.wood, "flex-1 px-1! whitespace-nowrap")}>
          Jogar fora
        </button>
      </div>
    </div>
  );
}
