"use client";

import { findFurniture, shopKeyOf } from "@/modules/catalog";
import type { PlacedItemView } from "@/modules/cafe/client";
import { PriceTag } from "../hud/currency";
import { stoveOfferFor, type StoveOffer } from "../interaction/stove-offer";
import { cx, ui } from "../theme";

type ItemActionsProps = {
  item: PlacedItemView;
  playerLevel: number;
  canBuyAnother: boolean;
  onRotate: () => void;
  onMove: () => void;
  onStore: () => void;
  onBuyAnother: () => void;
  onImprove: (offer: StoveOffer) => void;
  onSell: () => void;
};

/**
 * What can be done with the selected item, right next to it. Only one row of
 * buttons, without a frame: a card here would cover the furniture around.
 */
export function ItemActions({ item, playerLevel, canBuyAnother, onRotate, onMove, onStore, onBuyAnother, onImprove, onSell }: ItemActionsProps) {
  const furniture = findFurniture(item.furnitureKey);
  // Another improved stove comes from the shop as it is sold.
  const forSale = furniture && findFurniture(shopKeyOf(furniture.key));
  if (!furniture || !forSale) return null;
  const offer = stoveOfferFor(furniture, playerLevel);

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
      {offer && (
        <button type="button" onClick={() => onImprove(offer)} className={cx(ui.button, ui.gold, "pointer-events-auto")}>
          {offer === "swap" ? "Trocar" : "Evoluir"}
        </button>
      )}
      <button
        type="button"
        onClick={onBuyAnother}
        disabled={!canBuyAnother}
        title={canBuyAnother ? (forSale === furniture ? "Comprar outro igual" : "Comprar outro, sem evoluir") : "Saldo insuficiente"}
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
