"use client";

import { findFurniture } from "@/modules/catalog";
import type { PlacedItemView } from "@/modules/cafe/client";
import { PriceTag } from "../hud/currency";
import { DialogCard, Modal } from "../panels/panel-shell";
import { cx, ui } from "../theme";

type SellDialogProps = { item: PlacedItemView; onConfirm: () => void; onClose: () => void };

/** GDD: selling refunds 50% of the price (rounded down), in the same currency. */
export function SellDialog({ item, onConfirm, onClose }: SellDialogProps) {
  const furniture = findFurniture(item.furnitureKey);
  if (!furniture) return null;
  const refund = Math.floor(furniture.price.amount / 2);

  return (
    <Modal title="Vender móvel" onClose={onClose}>
      <DialogCard title="Vender" onClose={onClose}>
        <p className="gm-title text-lg">Vender {furniture.name}?</p>
        <p className="mt-1 text-sm">
          Você recebe de volta <PriceTag currency={furniture.price.currency} amount={refund} /> (metade do preço).
        </p>
        <div className="mt-4 flex justify-end gap-2">
          <button type="button" onClick={onClose} className={cx(ui.button, ui.wood)}>
            Cancelar
          </button>
          <button type="button" onClick={onConfirm} autoFocus className={cx(ui.button, ui.danger)}>
            Vender
          </button>
        </div>
      </DialogCard>
    </Modal>
  );
}
