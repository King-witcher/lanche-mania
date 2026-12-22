"use client";

import { findFurniture, type FurnitureKind } from "@/modules/catalog";
import { PriceTag } from "../hud/currency";
import type { Placement, SeatPreview } from "../interaction/screen-mode";
import { SEAT_PROBLEM_TEXT } from "../format";
import { cx, ui } from "../theme";

type PlacementBarProps = {
  placement: Placement;
  /** Being dragged: releasing the pointer places it, so there is nothing to click. */
  held: boolean;
  valid: boolean;
  seats: SeatPreview;
  onRotate: () => void;
  onConfirm: () => void;
  onCancel: () => void;
};

export function PlacementBar({ placement, held, valid, seats, onRotate, onConfirm, onCancel }: PlacementBarProps) {
  const furniture = findFurniture(placement.furnitureKey);
  const buying = placement.movingItemId === null;
  return (
    <div className={cx(ui.panel, "pointer-events-auto flex flex-wrap items-center justify-center gap-x-2.5 gap-y-2 px-3 py-2")}>
      <span className="gm-title text-base">
        {buying ? "Comprando" : "Movendo"}: {furniture?.name}
        {buying && furniture && (
          <>
            {" "}
            · <PriceTag {...furniture.price} />
          </>
        )}
      </span>
      <span className={cx("text-xs font-bold", valid ? "text-[#1f7a55]" : "text-[#c2403c]")}>
        {valid ? "Cabe aqui" : "Não cabe aqui"}
      </span>
      {valid && <SeatHint seats={seats} />}
      {held ? (
        <span className="px-1 text-sm">
          Solte para colocar<span className="any-pointer-coarse:hidden"> · R gira · Esc cancela</span>
        </span>
      ) : (
        <>
          <span className="px-1 text-sm any-pointer-coarse:hidden">Clique para {buying ? "comprar" : "colocar"}</span>
          <button type="button" onClick={onRotate} title="Atalho: R ou botão direito" className={cx(ui.button, ui.wood)}>
            Girar
          </button>
          {/* With a mouse the ghost follows the pointer here, so the click on the floor is the confirmation. */}
          <button
            type="button"
            onClick={onConfirm}
            disabled={!valid}
            className={cx(ui.button, ui.primary, "hidden any-pointer-coarse:inline-flex")}
          >
            {buying ? "Comprar aqui" : "Colocar aqui"}
          </button>
          <button type="button" onClick={onCancel} title="Atalho: Esc" className={cx(ui.button, ui.wood)}>
            {buying ? "Parar de comprar" : "Cancelar"}
          </button>
        </>
      )}
    </div>
  );
}

function SeatHint({ seats }: { seats: SeatPreview }) {
  if (!seats) return null;
  const { chair, othersChange, kind } = seats;
  const parts: { text: string; good: boolean }[] = [];
  if (chair) parts.push(chair.seat ? { text: "Vira lugar", good: true } : { text: SEAT_PROBLEM_TEXT[chair.problem], good: false });
  if (othersChange !== 0) parts.push({ text: othersText(othersChange, kind), good: othersChange > 0 });
  if (kind === "table" && othersChange === 0) parts.push({ text: "Lugares não mudam", good: true });
  return parts.map(({ text, good }) => (
    <span key={text} className={cx("text-xs font-bold", good ? "text-[#1f7a55]" : "text-[#c2403c]")}>
      {text}
    </span>
  ));
}

function othersText(change: number, kind: FurnitureKind): string {
  const amount = Math.abs(change);
  const what = `${change > 0 ? "+" : "−"}${amount} ${amount === 1 ? "lugar" : "lugares"}`;
  // A table changes seats by being faced or not; anything else only by opening or blocking the way.
  if (kind === "table") return what;
  return `${what} ${amount === 1 ? "em outra cadeira" : "em outras cadeiras"} (${change > 0 ? "abre" : "bloqueia"} a passagem do garçom)`;
}
