"use client";

import { findFurniture } from "@/modules/catalog";
import type { PlacedItemView } from "@/modules/cafe/client";
import { PriceTag } from "../hud/currency";
import { cx, ui } from "../theme";

type ItemActionsProps = {
  item: PlacedItemView;
  canBuyAnother: boolean;
  onRotate: () => void;
  onMove: () => void;
  onBuyAnother: () => void;
  onSell: () => void;
};

/**
 * What can be done with the selected item, right next to it. Only one row of
 * buttons, without a frame: a card here would cover the furniture around.
 */
export function ItemActions({ item, canBuyAnother, onRotate, onMove, onBuyAnother, onSell }: ItemActionsProps) {
  const furniture = findFurniture(item.furnitureKey);
  if (!furniture) return null;

  return (
    <div className="gm-pop flex flex-wrap justify-center gap-1" role="toolbar" aria-label={furniture.name}>
      <button type="button" onClick={onRotate} title="Atalho: R" className={cx(ui.button, ui.mint, "pointer-events-auto")}>
        Girar
      </button>
      <button type="button" onClick={onMove} className={cx(ui.button, ui.mint, "pointer-events-auto")}>
        Mover
      </button>
      <button
        type="button"
        onClick={onBuyAnother}
        disabled={!canBuyAnother}
        title={canBuyAnother ? "Comprar outro igual" : "Saldo insuficiente"}
        className={cx(ui.button, ui.gold, "pointer-events-auto")}
      >
        Mais um <PriceTag {...furniture.price} />
      </button>
      <button type="button" onClick={onSell} title="Atalho: Delete" className={cx(ui.button, ui.danger, "pointer-events-auto")}>
        Vender
      </button>
    </div>
  );
}
