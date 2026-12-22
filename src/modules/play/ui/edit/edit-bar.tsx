"use client";

import { findFurniture } from "@/modules/catalog";
import { seating, type CafeView, type PlacedItemView } from "@/modules/cafe/client";
import { SEAT_PROBLEM_TEXT } from "../format";
import { cx, ui } from "../theme";

type EditBarProps = {
  cafe: CafeView;
  selected: PlacedItemView | null;
  canUndo: boolean;
  onUndo: () => void;
  onShop: () => void;
  onDone: () => void;
};

export function EditBar({ cafe, selected, canUndo, onUndo, onShop, onDone }: EditBarProps) {
  const name = selected && findFurniture(selected.furnitureKey)?.name;
  const chair = selected?.kind === "chair" ? seating(cafe).chairs.get(selected.id) : undefined;
  return (
    <div className={cx(ui.panel, "pointer-events-auto flex flex-wrap items-center justify-center gap-x-2.5 gap-y-2 px-3 py-2")}>
      <p className="pr-3 text-sm leading-tight">
        <span className="gm-title block text-base">{name ?? "Modo edição"}</span>
        {chair && !chair.seat ? (
          <span className="font-bold text-[#c2403c]">{SEAT_PROBLEM_TEXT[chair.problem]}</span>
        ) : (
          <>
            <span className="any-pointer-coarse:hidden">Arraste um móvel para mover. Botão direito gira.</span>
            <span className="hidden any-pointer-coarse:inline">
              {selected ? "Arraste o móvel selecionado para mover." : "Toque num móvel para selecionar."}
            </span>
          </>
        )}
      </p>
      <button type="button" onClick={onUndo} disabled={!canUndo} title="Atalho: Ctrl+Z" className={cx(ui.button, ui.wood)}>
        Desfazer
      </button>
      <button type="button" onClick={onShop} className={cx(ui.button, ui.wood)}>
        Loja
      </button>
      <button type="button" onClick={onDone} className={cx(ui.button, ui.primary)}>
        Concluir
      </button>
    </div>
  );
}
