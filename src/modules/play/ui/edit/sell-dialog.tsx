"use client";

import { eventCollectionOf, findFurniture, isKeepsake, resaleOf } from "@/modules/catalog";
import { PriceTag } from "../hud/currency";
import { DialogCard, Modal } from "../panels/panel-shell";
import { cx, ui } from "../theme";
import { sellVerb } from "./sell-verb";

type SellDialogProps = {
  furnitureKey: string;
  /** Equal pieces that can go at once: more than one only in the chest. */
  quantity?: number;
  onConfirm: (count: number) => void;
  onClose: () => void;
};

export function SellDialog({ furnitureKey, quantity = 1, onConfirm, onClose }: SellDialogProps) {
  const furniture = findFurniture(furnitureKey);
  if (!furniture) return null;
  const event = eventCollectionOf(furniture.key);
  const refund = resaleOf(furniture);
  const several = quantity > 1;
  const isGift = isKeepsake(furniture.key);
  const verb = sellVerb(furniture.key);

  return (
    <Modal title={`${verb} móvel`} onClose={onClose}>
      <DialogCard title={verb} onClose={onClose}>
        <p className="gm-title text-lg">{verb} {furniture.name}?</p>
        {isGift ? (
          <p className="mt-1 text-sm">Presente não se vende: ele vai embora sem devolver moedas. Se só quiser tirar da sala, guarde no baú.</p>
        ) : (
          <p className="mt-1 text-sm">
            Você recebe de volta <PriceTag currency={refund.currency} amount={refund.amount} /> {several && "por peça "}(metade do preço).
          </p>
        )}
        {several && !isGift && (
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
              {verb} {isGift ? "todos" : "todas"}
            </button>
          )}
          <button type="button" onClick={() => onConfirm(1)} autoFocus className={cx(ui.button, ui.danger)}>
            {several ? `${verb} 1` : verb}
          </button>
        </div>
      </DialogCard>
    </Modal>
  );
}
