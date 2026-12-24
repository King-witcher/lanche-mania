"use client";

import { findFurniture, swapsOf, type Furniture, type Price } from "@/modules/catalog";
import type { GameSnapshot } from "../../application/snapshot";
import { PriceTag } from "../hud/currency";
import { cx, ui } from "../theme";
import { DialogCard, Modal } from "./panel-shell";
import { canAfford } from "./shop/afford";
import { FurnitureArt } from "./shop/item-art";
import { PieceBenefit } from "./shop/piece-benefit";
import { stoveBonus } from "./stove-bonus";

type SwapDialogProps = {
  snapshot: GameSnapshot;
  itemId: string;
  pending: boolean;
  onConfirm: (fromKey: string, toKey: string) => void;
  onClose: () => void;
};

/** Models to put in place of a plain stove (GDD §4) or of a counter (GDD §5), which keeps the food on it. */
export function SwapDialog({ snapshot, itemId, pending, onConfirm, onClose }: SwapDialogProps) {
  const item = snapshot.cafe.items.find(({ id }) => id === itemId);
  const from = item && findFurniture(item.furnitureKey);
  // The newest first, as in the shop: a worse one, which loses coins, is never what a quick click finds.
  const swaps = from
    ? swapsOf(from)
        .filter(({ to }) => to.unlockLevel <= snapshot.progress.level)
        .toSorted((a, b) => b.to.unlockLevel - a.to.unlockLevel)
    : [];
  if (!from || swaps.length === 0) return null;
  const isCounter = from.kind === "counter";

  return (
    <Modal title={isCounter ? "Trocar balcão" : "Trocar fogão"} onClose={onClose}>
      <DialogCard title="Trocar" onClose={onClose}>
        <p className="text-sm">
          {isCounter
            ? "Balcão com aparador deixa um garçom cuidar de mais lugares. Cada garçom usa um."
            : `Cada prato: ${stoveBonus(1)} que no fogão simples. Os ingredientes acompanham as porções. Depois, evolui até o nível 3.`}
        </p>
        <ul className="mt-2 max-h-[50dvh] overflow-y-auto">
          {swaps.map(({ to, price }) => (
            <ModelRow
              key={to.key}
              model={to}
              price={price}
              affordable={canAfford(snapshot.wallet, price)}
              pending={pending}
              onChoose={() => onConfirm(from.key, to.key)}
            />
          ))}
        </ul>
        <p className="mt-2 text-xs">
          {isCounter
            ? "O preço já desconta a venda do balcão atual. A comida e o tempero continuam nele."
            : "O preço já desconta a venda do simples. O prato que está no fogo continua."}
        </p>
      </DialogCard>
    </Modal>
  );
}

type ModelRowProps = { model: Furniture; price: Price; affordable: boolean; pending: boolean; onChoose: () => void };

function ModelRow({ model, price, affordable, pending, onChoose }: ModelRowProps) {
  const isCounter = model.kind === "counter";
  const getsBack = price.amount < 0;
  return (
    <li className="flex items-center gap-2 border-b border-dashed border-[#4a2e1b]/25 py-1 last:border-b-0">
      <FurnitureArt furniture={model} />
      <span className="flex flex-1 flex-col items-start gap-1">
        <span className="gm-title leading-tight">{model.name}</span>
        <span className="text-xs">
          Decoração {model.decorScore}, na média dos {isCounter ? "balcões" : "fogões"}
        </span>
        {isCounter && <PieceBenefit furniture={model} />}
        <button
          type="button"
          onClick={onChoose}
          disabled={pending || !affordable}
          aria-label={`Trocar por ${model.name}`}
          title={affordable ? undefined : "Saldo insuficiente"}
          className={cx(ui.button, ui.gold)}
        >
          {getsBack ? "Trocar e receber" : "Trocar"} <PriceTag currency={price.currency} amount={Math.abs(price.amount)} />
        </button>
      </span>
    </li>
  );
}
