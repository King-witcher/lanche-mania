"use client";

import { EVENT_BASE_LEVEL, eventCollectionOf, findFurniture, furnitureRefund, priceAt } from "@/modules/catalog";
import type { PlacedItemView } from "@/modules/cafe/client";
import { PriceTag } from "../hud/currency";
import { DialogCard, Modal } from "../panels/panel-shell";
import { cx, ui } from "../theme";

type SellDialogProps = { item: PlacedItemView; playerLevel: number; onConfirm: () => void; onClose: () => void };

export function SellDialog({ item, playerLevel, onConfirm, onClose }: SellDialogProps) {
  const furniture = findFurniture(item.furnitureKey);
  if (!furniture) return null;
  const event = eventCollectionOf(furniture.key);
  const refund = furnitureRefund(furniture.price);
  const costsMore = priceAt(furniture, playerLevel).amount > furniture.price.amount;

  return (
    <Modal title="Vender móvel" onClose={onClose}>
      <DialogCard title="Vender" onClose={onClose}>
        <p className="gm-title text-lg">Vender {furniture.name}?</p>
        <p className="mt-1 text-sm">
          Você recebe de volta <PriceTag currency={refund.currency} amount={refund.amount} /> ({costsMore ? `metade do que ela custa até o nível ${EVENT_BASE_LEVEL}` : "metade do preço"}).
        </p>
        {event && <p className="mt-1 text-sm">É da {event.name}: depois que ela sai da loja, não dá para comprar de novo.</p>}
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
