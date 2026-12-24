"use client";

import { findFurniture, priceAt } from "@/modules/catalog";
import { PriceTag } from "../hud/currency";
import type { Placement } from "../interaction/screen-mode";
import { cx, ui } from "../theme";

type PlacementBarProps = {
  placement: Placement;
  playerLevel: number;
  /** Being dragged: releasing the pointer places it, so there is nothing to click. */
  held: boolean;
  valid: boolean;
  /** Copies in the chest, counting the one in hand. */
  inChest: number;
  onRotate: () => void;
  onConfirm: () => void;
  onCancel: () => void;
};

/** Nothing here depends on the tile: the ghost and the floor already show whether it fits and counts as a seat. */
export function PlacementBar({ placement, playerLevel, held, valid, inChest, onRotate, onConfirm, onCancel }: PlacementBarProps) {
  const furniture = findFurniture(placement.furnitureKey);
  const { fromChest } = placement;
  const buying = placement.movingItemId === null && !fromChest;
  const onWall = furniture?.kind === "wall_decor";
  return (
    <div className={cx(ui.panel, "pointer-events-auto flex flex-wrap items-center justify-center gap-x-2.5 gap-y-2 px-3 py-2")}>
      <span className="gm-title text-base">
        {buying ? "Comprando" : fromChest ? "Do baú" : "Movendo"}: {furniture?.name}
        {fromChest && inChest > 1 && ` (${inChest})`}
        {buying && furniture && (
          <>
            {" "}
            · <PriceTag {...priceAt(furniture, playerLevel)} />
          </>
        )}
      </span>
      {held ? (
        <span className="px-1 text-sm">
          Solte para colocar<span className="any-pointer-coarse:hidden">{!onWall && " · R gira"} · Esc cancela</span>
        </span>
      ) : (
        <>
          <span className="px-1 text-sm any-pointer-coarse:hidden">Clique para {buying ? "comprar" : "colocar"}{onWall && " · aponte para a outra parede para trocar"}</span>
          <button
            type="button"
            onClick={onRotate}
            title={onWall ? undefined : "Atalho: R ou botão direito"}
            // The mouse already picks the wall by pointing at it.
            className={cx(ui.button, ui.wood, onWall && "hidden any-pointer-coarse:inline-flex")}
          >
            {onWall ? "Trocar de parede" : "Girar"}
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
            {buying ? "Parar de comprar" : fromChest ? "Parar" : "Cancelar"}
          </button>
        </>
      )}
    </div>
  );
}
