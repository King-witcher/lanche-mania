"use client";

import { findFurniture } from "@/modules/catalog";
import type { PlacedItemView } from "@/modules/cafe/client";
import { cx, ui } from "../theme";

type EditBarProps = {
  selected: PlacedItemView | null;
  pending: boolean;
  onMove: () => void;
  onRotate: () => void;
  onSell: () => void;
  onShop: () => void;
  onDone: () => void;
};

export function EditBar({ selected, pending, onMove, onRotate, onSell, onShop, onDone }: EditBarProps) {
  const name = selected ? findFurniture(selected.furnitureKey)?.name : null;
  return (
    <div className={cx(ui.panel, "pointer-events-auto flex flex-wrap items-center justify-center gap-2 p-2")}>
      <span className="px-2 text-sm font-semibold">
        {name ? `Selecionado: ${name}` : "Modo edição: toque num móvel"}
      </span>
      {selected && (
        <>
          <button type="button" onClick={onMove} disabled={pending} className={cx(ui.button, ui.mint)}>
            Mover
          </button>
          <button type="button" onClick={onRotate} disabled={pending} className={cx(ui.button, ui.mint)}>
            Girar
          </button>
          <button type="button" onClick={onSell} disabled={pending} className={cx(ui.button, ui.danger)}>
            Vender
          </button>
        </>
      )}
      <button type="button" onClick={onShop} className={cx(ui.button, ui.wood)}>
        Loja
      </button>
      <button type="button" onClick={onDone} className={cx(ui.button, ui.primary)}>
        Concluir
      </button>
    </div>
  );
}
