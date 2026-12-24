"use client";

import { equalLimitAt, seating } from "@/modules/cafe/client";
import { findFurniture, FORGIVING_LEVELS, type Furniture } from "@/modules/catalog";
import type { GameSnapshot } from "../../application/snapshot";
import { cx, ui } from "../theme";
import { SEAT_PROBLEM_TEXT } from "../format";
import { AVERAGE_TEXT, copiesOf, worthNow } from "../panels/shop/decor-points";
import { DecorValue } from "../panels/shop/decor-value";
import { setLines } from "../panels/shop/set-lines";
import { SetList } from "../panels/shop/set-list";
import { stationText } from "../panels/shop/piece-benefit";
import { hallFacts } from "../state/hall-facts";

type ItemTooltipProps = {
  snapshot: GameSnapshot;
  itemId: string;
  onEdit?: () => void;
  /** Only on a counter, once there is another model to put in its place. */
  onSwap?: () => void;
};

/** Small card next to a clicked piece without food: what it is and what it does. */
export function ItemTooltip({ snapshot, itemId, onEdit, onSwap }: ItemTooltipProps) {
  const item = snapshot.cafe.items.find((i) => i.id === itemId);
  const furniture = item && findFurniture(item.furnitureKey);
  if (!item || !furniture) return null;

  return (
    <div
      role="status"
      className={cx(ui.tip, "pointer-events-none w-72 p-1.5 text-sm")}
    >
      <p className="gm-title text-base">{furniture.name}</p>
      {item.kind === "counter" && <EmptyCounterLines snapshot={snapshot} />}
      {furniture.stationSeats && <p className="text-[#1f7a55]">{stationText(furniture.stationSeats)} para um garçom.</p>}
      {item.kind === "chair" && <ChairLines snapshot={snapshot} chairId={item.id} />}
      {item.kind === "table" && <TableLines snapshot={snapshot} tableId={item.id} />}
      {furniture.decorScore > 0 && (
        <DecorLine snapshot={snapshot} furniture={furniture} />
      )}
      {onSwap && (
        <button type="button" onClick={onSwap} className={cx(ui.button, ui.gold, "pointer-events-auto mt-1.5 w-full")}>
          Trocar balcão
        </button>
      )}
      {onEdit && (
        <button type="button" onClick={onEdit} className={cx(ui.button, ui.mint, "pointer-events-auto mt-1.5 w-full")}>
          Editar móvel
        </button>
      )}
    </div>
  );
}

function EmptyCounterLines({ snapshot }: { snapshot: GameSnapshot }) {
  const { isOpen, servingsOnCounters } = hallFacts(snapshot);
  const reviewed = snapshot.progress.level > FORGIVING_LEVELS;
  return (
    <>
      <p className={ui.muted}>Vazio. Sirva um prato pronto do fogão.</p>
      {isOpen && servingsOnCounters === 0 && <p className="mt-1 text-xs text-[#8a2a24]">Sem comida, os clientes vão embora{reviewed && " e avaliam mal"}.</p>}
    </>
  );
}

function DecorLine({ snapshot: { cafe, serverNow }, furniture }: { snapshot: GameSnapshot; furniture: Furniture }) {
  const worth = worthNow(furniture, serverNow);
  const average = AVERAGE_TEXT[furniture.kind];
  const limit = equalLimitAt(furniture, serverNow);
  const tooMany = !average && copiesOf(furniture, cafe) > limit;
  return (
    <div className={ui.muted}>
      {tooMany ? (
        `Você tem mais de ${limit} iguais: as que passam disso não somam decoração.`
      ) : (
        <DecorValue points={worth} />
      )}
      {!tooMany && worth.event && ` até ${worth.event.until}`}
      {average && ` ${average}`}
      <SetList sets={setLines(furniture.key, cafe)} />
    </div>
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
