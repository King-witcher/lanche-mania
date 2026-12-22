"use client";

import { findFurniture } from "@/modules/catalog";
import { PriceTag } from "../hud/currency";
import type { Placement } from "../interaction/screen-mode";
import { cx, ui } from "../theme";

type PlacementBarProps = {
  placement: Placement;
  valid: boolean;
  pending: boolean;
  onRotate: () => void;
  onConfirm: () => void;
  onCancel: () => void;
};

export function PlacementBar({ placement, valid, pending, onRotate, onConfirm, onCancel }: PlacementBarProps) {
  const furniture = findFurniture(placement.furnitureKey);
  const buying = placement.movingItemId === null;
  return (
    <div className={cx(ui.panel, "pointer-events-auto flex flex-wrap items-center justify-center gap-2 p-2")}>
      <span className="px-2 text-sm font-semibold">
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
      <button type="button" onClick={onRotate} className={cx(ui.button, ui.mint)}>
        Girar (R)
      </button>
      <button type="button" onClick={onConfirm} disabled={!valid || pending} className={cx(ui.button, ui.primary)}>
        {buying ? "Comprar aqui" : "Colocar aqui"}
      </button>
      <button type="button" onClick={onCancel} className={cx(ui.button, ui.wood)}>
        Cancelar (Esc)
      </button>
    </div>
  );
}
