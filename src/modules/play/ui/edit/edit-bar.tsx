"use client";

import { colorsOf, findFurniture } from "@/modules/catalog";
import { seating, type CafeView, type PlacedItemView } from "@/modules/cafe/client";
import { ColorSwatches } from "../color-swatches";
import { SEAT_PROBLEM_TEXT } from "../format";
import { isInAnotherColor } from "../interaction/use-layout-actions";
import { cx, ui } from "../theme";

type EditBarProps = {
  cafe: CafeView;
  selected: PlacedItemView | null;
  canUndo: boolean;
  onUndo: () => void;
  /** Seats beyond what the waiters look after. */
  idleSeats: number;
  onRotate: () => void;
  onStore: () => void;
  onPaint: (furnitureKey: string) => void;
  /** The color of the selected piece, on all of its kind. */
  onPaintAll: () => void;
  onSell: () => void;
  onShop: () => void;
  onChest: () => void;
  onDone: () => void;
};

/**
 * The only controls of the editor, off the room so they never cover the furniture.
 * With an item selected, its actions take the place of the shop and the chest.
 */
export function EditBar({ cafe, selected, canUndo, onUndo, idleSeats, onDone, ...on }: EditBarProps) {
  const furniture = selected ? findFurniture(selected.furnitureKey) : undefined;
  const chair = selected?.kind === "chair" ? seating(cafe).chairs.get(selected.id) : undefined;
  const colors = furniture ? colorsOf(furniture) : [];
  const isMixed = furniture !== undefined && cafe.items.some((item) => isInAnotherColor(item.furnitureKey, furniture.key));
  const inChest = cafe.stored.reduce((sum, { quantity }) => sum + quantity, 0);
  return (
    <div className={cx(ui.panel, "pointer-events-auto flex flex-wrap items-center justify-center gap-x-2.5 gap-y-2 px-3 py-2")}>
      <p className="pr-3 text-sm leading-tight">
        <span className="gm-title block text-base">{furniture?.name ?? "Modo edição"}</span>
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
        {idleSeats > 0 && (
          <span className="block font-bold text-[#c2403c]">
            {idleSeats === 1 ? "1 lugar está" : `${idleSeats} lugares estão`} sem garçom e não {idleSeats === 1 ? "traz" : "trazem"} clientes.
          </span>
        )}
      </p>
      <button type="button" onClick={onUndo} disabled={!canUndo} title="Atalho: Ctrl+Z" className={cx(ui.button, ui.wood)}>
        Desfazer
      </button>
      {furniture && colors.length > 0 && (
        <div className="flex items-center gap-1.5">
          <ColorSwatches pieces={colors} current={furniture.key} label={furniture.name} onChoose={({ key }) => on.onPaint(key)} />
          {isMixed && (
            <button type="button" onClick={on.onPaintAll} title="Pinta as outras iguais a esta" className={cx(ui.button, ui.mint)}>
              Pintar todas
            </button>
          )}
        </div>
      )}
      {furniture ? (
        <>
          <button type="button" onClick={on.onRotate} title="Atalho: R ou botão direito" className={cx(ui.button, ui.mint)}>
            {furniture.kind === "wall_decor" ? "Trocar de parede" : "Girar"}
          </button>
          <button type="button" onClick={on.onStore} title="Tira da sala sem vender. Atalho: G" className={cx(ui.button, ui.mint)}>
            Guardar
          </button>
          {/* With a mouse, the right-click menu sells without coming here; fingers have no such menu. */}
          <button type="button" onClick={on.onSell} className={cx(ui.button, ui.danger, "hidden any-pointer-coarse:inline-flex")}>
            Vender
          </button>
        </>
      ) : (
        <>
          <button type="button" onClick={on.onShop} className={cx(ui.button, ui.wood)}>
            Loja
          </button>
          <button type="button" onClick={on.onChest} title="Móveis guardados" className={cx(ui.button, ui.wood)}>
            Baú{inChest > 0 && ` (${inChest})`}
          </button>
        </>
      )}
      <button type="button" onClick={onDone} className={cx(ui.button, ui.primary)}>
        Concluir
      </button>
    </div>
  );
}
