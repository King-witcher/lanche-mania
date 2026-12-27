"use client";

import { seating } from "@/modules/cafe/client";
import { findFurniture, type Furniture } from "@/modules/catalog";
import type { GameSnapshot } from "../../application/contracts/snapshot";
import { SEAT_PROBLEM_TEXT } from "../format";
import { pieceNameOf, plaqueText } from "../gifts/gift-text";
import { offerLabel } from "../interaction/piece-offer";
import { ActionTile } from "../kit/action-tile";
import { DecorChange } from "../panels/shop/decor-value";
import { setLines } from "../panels/shop/set-lines";
import { SetList } from "../panels/shop/set-list";
import { hallFacts } from "../state/hall-facts";
import { cx, ui } from "../theme";
import { decorInRoom } from "./decor-in-room";

type ItemTooltipProps = {
  snapshot: GameSnapshot;
  itemId: string;
  onEdit?: () => void;
  /** Once there is another model to put in its place. */
  onSwap?: () => void;
};

/** Small card next to a clicked piece without food: its name, its numbers and what can be done. A sentence only for what the player may want to change. */
export function ItemTooltip({ snapshot, itemId, onEdit, onSwap }: ItemTooltipProps) {
  const item = snapshot.cafe.items.find((i) => i.id === itemId);
  const furniture = item && findFurniture(item.furnitureKey);
  if (!item || !furniture) return null;
  const plaque = plaqueText(furniture.key, snapshot.gifts.keepsakes, { neighbors: snapshot.neighbors, myId: snapshot.player.id });

  return (
    <div role="status" className={cx(ui.tip, "pointer-events-none min-w-48 max-w-64 p-1 text-center text-sm")}>
      <p className="gm-title text-base leading-tight">{pieceNameOf(furniture, snapshot.gifts.keepsakes)}</p>
      {plaque && <p className="font-semibold wrap-anywhere">{plaque}</p>}
      {item.kind === "counter" && <EmptyCounterLines snapshot={snapshot} />}
      {item.kind === "chair" && <ChairProblem snapshot={snapshot} chairId={item.id} />}
      {item.kind === "table" && <TableSeats snapshot={snapshot} tableId={item.id} />}
      <DecorLines snapshot={snapshot} furniture={furniture} />
      {(onSwap || onEdit) && (
        <div className="mt-1 flex justify-center">
          {onSwap && <ActionTile icon="swap" label="Trocar" name={offerLabel(furniture, "swap")} onClick={onSwap} />}
          {onEdit && <ActionTile icon="edit" label="Editar" name="Editar móvel" onClick={onEdit} />}
        </div>
      )}
    </div>
  );
}

function EmptyCounterLines({ snapshot }: { snapshot: GameSnapshot }) {
  return (
    <>
      <p className="font-semibold">Vazio</p>
      {hallFacts(snapshot).servingsOnCounters === 0 && <p className="text-[#8a2a24]">Sem comida, ninguém entra.</p>}
    </>
  );
}

function DecorLines({ snapshot: { cafe, serverNow }, furniture }: { snapshot: GameSnapshot; furniture: Furniture }) {
  const { points, note } = decorInRoom(furniture, cafe, serverNow);
  return (
    <>
      <DecorChange points={points} />
      {note && <p className={ui.muted}>{note}</p>}
      <SetList sets={setLines(furniture.key, cafe)} isShort />
    </>
  );
}

function TableSeats({ snapshot, tableId }: { snapshot: GameSnapshot; tableId: string }) {
  const seats = [...seating(snapshot.cafe).chairs.values()].filter((c) => c.seat && c.tableId === tableId).length;
  return <p className="font-semibold">{seats === 1 ? "1 lugar" : `${seats} lugares`}</p>;
}

function ChairProblem({ snapshot, chairId }: { snapshot: GameSnapshot; chairId: string }) {
  const status = seating(snapshot.cafe).chairs.get(chairId);
  if (!status) return null;
  const { seats, waiterSeats } = hallFacts(snapshot);
  const problem = !status.seat
    ? SEAT_PROBLEM_TEXT[status.problem]
    : seats > waiterSeats && `Os garçons só cuidam de ${waiterSeats} dos ${seats} lugares`;
  return problem && <p className="text-[#8a2a24]">{problem}.</p>;
}
