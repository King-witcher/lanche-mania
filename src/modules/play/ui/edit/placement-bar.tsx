"use client";

import { findFurniture } from "@/modules/catalog";
import type { KeepsakeView } from "@/modules/social/client";
import { pieceNameOf } from "../gifts/gift-text";
import { ActionIcon } from "../kit/action-tile";
import { PriceTag } from "../kit/currency";
import type { Placement } from "../interaction/screen-mode";
import { cx, ui } from "../theme";

type PlacementBarProps = {
  placement: Placement;
  keepsakes: readonly KeepsakeView[];
  /** Being dragged: releasing the pointer places it, so there is nothing to click. */
  held: boolean;
  valid: boolean;
  /** Dropped here, it sends the chair or table under it to the chest. */
  replacing: boolean;
  /** Copies in the chest, counting the one in hand. */
  inChest: number;
  /** Something to know before placing it, which does not stop it. */
  warning: string | null;
  onRotate: () => void;
  onConfirm: () => void;
  onCancel: () => void;
};

/** Little here depends on the tile: the ghost and the floor already show whether it fits and counts as a seat. */
export function PlacementBar({ placement, keepsakes, held, valid, replacing, inChest, warning, onRotate, onConfirm, onCancel }: PlacementBarProps) {
  const furniture = findFurniture(placement.furnitureKey);
  const { fromChest, onlyReplacing } = placement;
  const buying = placement.movingItemId === null && !fromChest;
  const thing = furniture?.kind === "table" ? "mesa" : "cadeira";
  const note = replacing ? `A ${thing} que está aí vai para o baú.` : onlyReplacing ? `Sala cheia: escolha uma ${thing} para trocar.` : warning;
  const onWall = furniture?.kind === "wall_decor";
  return (
    <div className={cx(ui.panel, "pointer-events-auto flex flex-wrap items-center justify-center gap-x-2.5 gap-y-2 px-3 py-2")}>
      <span className="gm-title text-base">
        {buying ? "Comprando" : fromChest ? "Do baú" : "Movendo"}: {furniture && pieceNameOf(furniture, keepsakes)}
        {fromChest && inChest > 1 && ` (${inChest})`}
        {buying && furniture && (
          <>
            {" "}
            · <PriceTag {...furniture.price} />
          </>
        )}
        {note && <span className={cx("block max-w-80 font-sans text-sm leading-tight font-bold", !replacing && "text-[#c2403c]")}>{note}</span>}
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
            <ActionIcon action="rotate" />
            {onWall ? "Trocar de parede" : "Girar"}
          </button>
          <button type="button" onClick={onCancel} title="Atalho: Esc" className={cx(ui.button, ui.wood)}>
            {fromChest ? "Parar" : "Cancelar"}
          </button>
          {/* With a mouse the ghost follows the pointer here, so the click on the floor is the confirmation. */}
          <button
            type="button"
            onClick={onConfirm}
            disabled={!valid}
            className={cx(ui.button, ui.primary, "hidden any-pointer-coarse:inline-flex")}
          >
            {replacing ? "Trocar aqui" : buying ? "Comprar aqui" : "Colocar aqui"}
          </button>
        </>
      )}
    </div>
  );
}
