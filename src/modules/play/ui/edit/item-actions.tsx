"use client";

import { findFurniture, shopKeyOf, stoveUpgradeOf } from "@/modules/catalog";
import type { PlacedItemView } from "@/modules/cafe/client";
import { PriceTag } from "../hud/currency";
import { cx, ui } from "../theme";

type ItemActionsProps = {
  item: PlacedItemView;
  canBuyAnother: boolean;
  onRotate: () => void;
  onMove: () => void;
  onStore: () => void;
  onBuyAnother: () => void;
  onUpgrade: () => void;
  onSell: () => void;
};

/**
 * What can be done with the selected item, right next to it. Only one row of
 * buttons, without a frame: a card here would cover the furniture around.
 */
export function ItemActions({ item, canBuyAnother, onRotate, onMove, onStore, onBuyAnother, onUpgrade, onSell }: ItemActionsProps) {
  const furniture = findFurniture(item.furnitureKey);
  // Another improved stove comes from the shop at level 1.
  const forSale = furniture && findFurniture(shopKeyOf(furniture.key));
  if (!furniture || !forSale) return null;

  return (
    <div className="gm-pop flex flex-wrap justify-center gap-1" role="toolbar" aria-label={furniture.name}>
      <button type="button" onClick={onRotate} title="Atalho: R" className={cx(ui.button, ui.mint, "pointer-events-auto")}>
        {furniture.kind === "wall_decor" ? "Trocar de parede" : "Girar"}
      </button>
      <button type="button" onClick={onMove} className={cx(ui.button, ui.mint, "pointer-events-auto")}>
        Mover
      </button>
      <button
        type="button"
        onClick={onStore}
        title="Tira da sala sem vender. Atalho: G"
        className={cx(ui.button, ui.mint, "pointer-events-auto")}
      >
        Guardar
      </button>
      {stoveUpgradeOf(furniture) && (
        <button type="button" onClick={onUpgrade} className={cx(ui.button, ui.gold, "pointer-events-auto")}>
          Evoluir
        </button>
      )}
      <button
        type="button"
        onClick={onBuyAnother}
        disabled={!canBuyAnother}
        title={canBuyAnother ? (forSale === furniture ? "Comprar outro igual" : "Comprar outro, no nível 1") : "Saldo insuficiente"}
        className={cx(ui.button, ui.gold, "pointer-events-auto")}
      >
        Mais um <PriceTag {...forSale.price} />
      </button>
      <button type="button" onClick={onSell} title="Atalho: Delete" className={cx(ui.button, ui.danger, "pointer-events-auto")}>
        Vender
      </button>
    </div>
  );
}
