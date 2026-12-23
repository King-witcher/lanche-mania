"use client";

import { EQUAL_DECOR_LIMIT, seating } from "@/modules/cafe/client";
import { findFurniture, findRecipe, type Furniture } from "@/modules/catalog";
import { formatDuration } from "@/modules/kitchen/client";
import type { GameSnapshot } from "../../application/snapshot";
import { cx, ui } from "../theme";
import { PriceTag } from "./currency";
import { SEAT_PROBLEM_TEXT } from "../format";
import { copiesOf, isAveraged } from "../panels/shop/decor-points";
import { DecorValue } from "../panels/shop/decor-value";
import { setLines } from "../panels/shop/set-lines";
import { SetList } from "../panels/shop/set-list";
import { hallFacts } from "../state/hall-facts";

type ItemTooltipProps = {
  snapshot: GameSnapshot;
  itemId: string;
  onEdit: () => void;
  /** Asks to throw away the servings on this counter; the screen confirms first. */
  onDiscard: () => void;
};

/** Small card next to a clicked counter, table, chair or decoration: what it is and what it does. */
export function ItemTooltip({ snapshot, itemId, onEdit, onDiscard }: ItemTooltipProps) {
  const item = snapshot.cafe.items.find((i) => i.id === itemId);
  const furniture = item && findFurniture(item.furnitureKey);
  if (!item || !furniture) return null;

  const hasFood = snapshot.kitchen.counters.some((c) => c.id === itemId && c.servings > 0);

  return (
    <div
      role="status"
      className={cx(ui.tip, "pointer-events-none w-72 p-1.5 text-sm")}
    >
      <p className="gm-title text-base">{furniture.name}</p>
      {item.kind === "counter" && <CounterLines snapshot={snapshot} counterId={item.id} />}
      {item.kind === "chair" && <ChairLines snapshot={snapshot} chairId={item.id} />}
      {item.kind === "table" && <TableLines snapshot={snapshot} tableId={item.id} />}
      {furniture.decorScore > 0 && (
        <DecorLine snapshot={snapshot} furniture={furniture} />
      )}
      <button type="button" onClick={onEdit} className={cx(ui.button, ui.mint, "pointer-events-auto mt-1.5 w-full")}>
        Mover, guardar ou vender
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
        {facts.isOpen && facts.servingsOnCounters === 0 && (
          <p className="mt-1 text-xs text-[#8a2a24]">
            Sem comida, os clientes vão embora e avaliam mal a lanchonete. Vai sair? Toque na porta para fechar.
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
      <p className={ui.muted}>Porções no balcão não estragam. Os clientes pedem de qualquer balcão, e cada prato atrai mais quem gosta dele.</p>
      {facts.foodLastsMs !== null && (
        <p className={ui.muted}>Todos os balcões juntos duram cerca de {formatDuration(facts.foodLastsMs)} no movimento normal.</p>
      )}
    </>
  );
}

function DecorLine({ snapshot: { cafe }, furniture }: { snapshot: GameSnapshot; furniture: Furniture }) {
  const { kind, decorScore } = furniture;
  const averaged = isAveraged(kind);
  const tooMany = !averaged && copiesOf(furniture, cafe) > EQUAL_DECOR_LIMIT;
  return (
    <div className={ui.muted}>
      {tooMany ? (
        `Você tem mais de ${EQUAL_DECOR_LIMIT} iguais: as que passam disso não somam decoração.`
      ) : (
        <DecorValue points={{ text: averaged ? `${decorScore}` : `+${decorScore}` }} />
      )}
      {averaged && ` ${AVERAGE_TEXT[kind as keyof typeof AVERAGE_TEXT]}`}
      <SetList sets={setLines(furniture.key, cafe)} />
    </div>
  );
}

const AVERAGE_TEXT = {
  stove: "Conta a média de todos os fogões.",
  counter: "Conta a média de todos os balcões.",
  table: "Conta a média de todas as mesas.",
  chair: "Conta a média de todas as cadeiras.",
} as const;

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
  const { seats, waiterSeats } = hallFacts(snapshot);
  if (status.seat && seats > waiterSeats) {
    return (
      <p className="text-[#8a2a24]">
        O salão tem {seats} lugares, mas os garçons só cuidam de {waiterSeats}: os outros não trazem clientes.
      </p>
    );
  }
  return status.seat ? (
    <p className="text-[#1f7a55]">Virada para uma mesa e com passagem: conta como lugar para clientes.</p>
  ) : (
    <p className="text-[#8a2a24]">{SEAT_PROBLEM_TEXT[status.problem]}.</p>
  );
}
