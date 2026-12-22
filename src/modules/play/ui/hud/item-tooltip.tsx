"use client";

import { seating } from "@/modules/cafe/client";
import { findFurniture, findRecipe } from "@/modules/catalog";
import { DECOR_BONUS_PER_POINT, MAX_DECOR_BONUS, REPUTATION_LOSS_MISSED } from "@/modules/dining/client";
import { formatDuration } from "@/modules/kitchen/client";
import type { GameSnapshot } from "../../application/snapshot";
import type { ScreenPoint } from "../scene/types";
import { cx, ui } from "../theme";
import { PriceTag } from "./currency";
import { formatDecimal, formatPercent, SEAT_PROBLEM_TEXT } from "../format";
import { hallFacts } from "../state/hall-facts";

type ItemTooltipProps = {
  snapshot: GameSnapshot;
  itemId: string;
  at: ScreenPoint;
  onEdit: () => void;
  /** Asks to throw away the servings on this counter; the screen confirms first. */
  onDiscard: () => void;
};

/** Small card next to a clicked counter, table, chair or decoration: what it is and what it does. */
export function ItemTooltip({ snapshot, itemId, at, onEdit, onDiscard }: ItemTooltipProps) {
  const item = snapshot.cafe.items.find((i) => i.id === itemId);
  const furniture = item && findFurniture(item.furnitureKey);
  if (!item || !furniture) return null;

  const hasFood = snapshot.kitchen.counters.some((c) => c.id === itemId && c.servings > 0);

  return (
    <div
      role="status"
      className={cx(ui.tip, "pointer-events-none absolute z-30 w-72 -translate-x-1/2 -translate-y-[calc(100%+12px)] p-1.5 text-sm")}
      style={{ left: at.x, top: at.y }}
    >
      <p className="gm-title text-base">{furniture.name}</p>
      {item.kind === "counter" && <CounterLines snapshot={snapshot} counterId={item.id} />}
      {item.kind === "chair" && <ChairLines snapshot={snapshot} chairId={item.id} />}
      {item.kind === "table" && <TableLines snapshot={snapshot} tableId={item.id} />}
      {furniture.decorScore > 0 && (
        <DecorLine snapshot={snapshot} decorScore={furniture.decorScore} />
      )}
      <button type="button" onClick={onEdit} className={cx(ui.button, ui.mint, "pointer-events-auto mt-1.5 w-full")}>
        Mover, girar ou vender
      </button>
      {hasFood && (
        <button type="button" onClick={onDiscard} className={cx(ui.button, ui.wood, "pointer-events-auto mt-1.5 w-full")}>
          Jogar comida fora
        </button>
      )}
    </div>
  );
}

function CounterLines({ snapshot, counterId }: { snapshot: GameSnapshot; counterId: string }) {
  const counter = snapshot.kitchen.counters.find((c) => c.id === counterId);
  const dish = counter?.recipeKey ? findRecipe(counter.recipeKey) : undefined;
  const facts = hallFacts(snapshot);

  if (!counter || !dish || counter.servings === 0) {
    return (
      <>
        <p className={ui.muted}>Vazio. Sirva um prato pronto do fogão.</p>
        {facts.servingsOnCounters === 0 && (
          <p className="mt-1 text-xs text-[#8a2a24]">
            Sem comida, cada cliente vai embora e a reputação cai {formatDecimal(REPUTATION_LOSS_MISSED)}.
          </p>
        )}
      </>
    );
  }
  return (
    <>
      <p>
        {dish.name}: <strong>{counter.servings}</strong> {counter.servings === 1 ? "porção" : "porções"} ·{" "}
        <PriceTag currency="coins" amount={counter.pricePerServing} /> cada
      </p>
      <p className={ui.muted}>Porções no balcão não estragam. Os clientes comem primeiro do balcão mais cheio.</p>
      {facts.foodLastsMs !== null && (
        <p className={ui.muted}>Todos os balcões juntos duram cerca de {formatDuration(facts.foodLastsMs)} neste ritmo.</p>
      )}
    </>
  );
}

function DecorLine({ snapshot, decorScore }: { snapshot: GameSnapshot; decorScore: number }) {
  const current = hallFacts(snapshot).decorBonus;
  return (
    <p className={ui.muted}>
      +{decorScore} de decoração: +{formatPercent(decorScore * DECOR_BONUS_PER_POINT)} de procura (até +
      {formatPercent(MAX_DECOR_BONUS)} no total). Bônus atual {formatPercent(current)}
      {current >= MAX_DECOR_BONUS ? ", já no máximo: mais decoração não traz clientes." : "."}
    </p>
  );
}

function TableLines({ snapshot, tableId }: { snapshot: GameSnapshot; tableId: string }) {
  const seats = [...seating(snapshot.cafe).chairs.values()].filter((c) => c.seat && c.tableId === tableId).length;
  return (
    <>
      <p>
        <strong>{seats}</strong> {seats === 1 ? "lugar" : "lugares"} nesta mesa.
      </p>
      <p className={ui.muted}>
        Cada cadeira encostada num lado da mesa (não na diagonal) e virada para ela vira um lugar, se o garçom tiver
        caminho livre do balcão até o lado da cadeira ou da mesa.
      </p>
    </>
  );
}

function ChairLines({ snapshot, chairId }: { snapshot: GameSnapshot; chairId: string }) {
  const status = seating(snapshot.cafe).chairs.get(chairId);
  if (!status) return null;
  return status.seat ? (
    <p className="text-[#1f7a55]">Virada para uma mesa e com passagem: conta como lugar para clientes.</p>
  ) : (
    <p className="text-[#8a2a24]">{SEAT_PROBLEM_TEXT[status.problem]}.</p>
  );
}
