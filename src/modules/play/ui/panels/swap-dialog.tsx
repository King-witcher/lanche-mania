"use client";

import { findFurniture, stoveSwapsOf, type Furniture, type Price } from "@/modules/catalog";
import type { GameSnapshot } from "../../application/snapshot";
import { PriceTag } from "../hud/currency";
import { cx, ui } from "../theme";
import { DialogCard, Modal } from "./panel-shell";
import { canAfford } from "./shop/afford";
import { FurnitureArt } from "./shop/item-art";
import { stoveBonus } from "./stove-bonus";

type SwapDialogProps = {
  snapshot: GameSnapshot;
  stoveId: string;
  pending: boolean;
  onConfirm: (furnitureKey: string) => void;
  onClose: () => void;
};

/** Models to put in place of a plain stove (GDD §4). They all cook alike, so only looks and price tell them apart. */
export function SwapDialog({ snapshot, stoveId, pending, onConfirm, onClose }: SwapDialogProps) {
  const item = snapshot.cafe.items.find(({ id }) => id === stoveId);
  const from = item && findFurniture(item.furnitureKey);
  const swaps = from ? stoveSwapsOf(from).filter(({ to }) => to.unlockLevel <= snapshot.progress.level) : [];
  if (swaps.length === 0) return null;

  return (
    <Modal title="Trocar fogão" onClose={onClose}>
      <DialogCard title="Trocar" onClose={onClose}>
        <p className="text-sm">
          Cada prato: {stoveBonus(1)} que no fogão simples. Os ingredientes acompanham as porções. Depois, evolui até o nível 3.
        </p>
        <ul className="mt-2 max-h-[50dvh] overflow-y-auto">
          {swaps.map(({ to, price }) => (
            <ModelRow
              key={to.key}
              model={to}
              price={price}
              affordable={canAfford(snapshot.wallet, price)}
              pending={pending}
              onChoose={() => onConfirm(to.key)}
            />
          ))}
        </ul>
        <p className="mt-2 text-xs">O preço já desconta a venda do simples. O prato que está no fogo continua.</p>
      </DialogCard>
    </Modal>
  );
}

type ModelRowProps = { model: Furniture; price: Price; affordable: boolean; pending: boolean; onChoose: () => void };

function ModelRow({ model, price, affordable, pending, onChoose }: ModelRowProps) {
  return (
    <li className="flex items-center gap-2 border-b border-dashed border-[#4a2e1b]/25 py-1 last:border-b-0">
      <FurnitureArt furniture={model} />
      <span className="flex flex-1 flex-col items-start gap-1">
        <span className="gm-title leading-tight">{model.name}</span>
        <span className="text-xs">Decoração {model.decorScore}, na média dos fogões</span>
        <button
          type="button"
          onClick={onChoose}
          disabled={pending || !affordable}
          aria-label={`Trocar por ${model.name}`}
          title={affordable ? undefined : "Saldo insuficiente"}
          className={cx(ui.button, ui.gold)}
        >
          Trocar <PriceTag {...price} />
        </button>
      </span>
    </li>
  );
}
