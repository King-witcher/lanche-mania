"use client";

import { EVENT_BASE_LEVEL, eventCollectionOf, findFurniture, furnitureRefund, priceAt } from "@/modules/catalog";
import { PriceTag } from "../hud/currency";
import { DialogCard, Modal } from "../panels/panel-shell";
import { cx, ui } from "../theme";

type SellDialogProps = {
  furnitureKey: string;
  /** Equal pieces that can go at once: more than one only in the chest. */
  quantity?: number;
  playerLevel: number;
  onConfirm: (count: number) => void;
  onClose: () => void;
};

export function SellDialog({ furnitureKey, quantity = 1, playerLevel, onConfirm, onClose }: SellDialogProps) {
  const furniture = findFurniture(furnitureKey);
  if (!furniture) return null;
  const event = eventCollectionOf(furniture.key);
  const refund = furnitureRefund(furniture.price);
  const costsMore = priceAt(furniture, playerLevel).amount > furniture.price.amount;
  const several = quantity > 1;

  return (
    <Modal title="Vender móvel" onClose={onClose}>
      <DialogCard title="Vender" onClose={onClose}>
        <p className="gm-title text-lg">Vender {furniture.name}?</p>
        <p className="mt-1 text-sm">
          Você recebe de volta <PriceTag currency={refund.currency} amount={refund.amount} /> {several && "por peça "}({costsMore ? `metade do que ela custa até o nível ${EVENT_BASE_LEVEL}` : "metade do preço"}).
        </p>
        {several && (
          <p className="mt-1 text-sm">
            Você tem {quantity} no baú: todas juntas dão <PriceTag currency={refund.currency} amount={refund.amount * quantity} />.
          </p>
        )}
        {event && <p className="mt-1 text-sm">É da {event.name}: depois que ela sai da loja, não dá para comprar de novo.</p>}
        <div className="mt-4 flex flex-wrap justify-end gap-2">
          <button type="button" onClick={onClose} className={cx(ui.button, ui.wood)}>
            Cancelar
          </button>
          {several && (
            <button type="button" onClick={() => onConfirm(quantity)} className={cx(ui.button, ui.danger)}>
              Vender todas
            </button>
          )}
          <button type="button" onClick={() => onConfirm(1)} autoFocus className={cx(ui.button, ui.danger)}>
            {several ? "Vender 1" : "Vender"}
          </button>
        </div>
      </DialogCard>
    </Modal>
  );
}
