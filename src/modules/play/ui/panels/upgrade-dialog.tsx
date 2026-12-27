"use client";

import { findFurniture, stoveUpgradeOf, type Furniture } from "@/modules/catalog";
import type { GameSnapshot } from "../../application/contracts/snapshot";
import { ActionIcon } from "../kit/action-tile";
import { PriceTag } from "../kit/currency";
import { cx, ui } from "../theme";
import { DialogCard, Modal } from "../kit/panel-shell";
import { canAfford } from "../kit/afford";
import { FurnitureArt } from "../kit/item-art";
import { stoveBonus } from "./stove-bonus";

type UpgradeDialogProps = {
  snapshot: GameSnapshot;
  stoveId: string;
  pending: boolean;
  onConfirm: (toLevel: number) => void;
  /** Missing until the player has the level for another model. */
  onSwap?: () => void;
  onClose: () => void;
};

/** The next level of a stove (GDD §4): how it looks, what it brings and what it costs. */
export function UpgradeDialog({ snapshot, stoveId, pending, onConfirm, onSwap, onClose }: UpgradeDialogProps) {
  const item = snapshot.cafe.items.find(({ id }) => id === stoveId);
  const from = item && findFurniture(item.furnitureKey);
  const upgrade = from && stoveUpgradeOf(from);
  if (!from || !upgrade?.to.stove) return null;

  const { to, price } = upgrade;
  const { level } = upgrade.to.stove;
  const locked = to.unlockLevel > snapshot.progress.level;
  const affordable = canAfford(snapshot.wallet, price);
  const busy = snapshot.kitchen.stoves.some((stove) => stove.id === stoveId && stove.recipeKey !== null);

  return (
    <Modal title="Evoluir fogão" onClose={onClose}>
      <DialogCard title="Evoluir" onClose={onClose}>
        <div className="flex items-center justify-center gap-3">
          <Stage furniture={from} />
          <span aria-hidden className="gm-title text-3xl">→</span>
          <Stage furniture={to} />
        </div>
        <p className="gm-title mt-2 text-center text-lg">{to.name}</p>
        <p className="mt-1 text-sm">Cada prato: {stoveBonus(level)} que no fogão simples. Os ingredientes acompanham as porções.</p>
        {busy && <p className="mt-1 text-sm">O prato que está nele continua. Se já está cozinhando, o tempo dele não muda.</p>}
        {locked && <p className="mt-2 text-sm font-semibold text-[#8a2a24]">Libera quando você chegar ao nível {to.unlockLevel}.</p>}
        {!locked && !affordable && <p className="mt-2 text-sm font-semibold text-[#8a2a24]">Saldo insuficiente.</p>}
        <div className="mt-4 flex flex-wrap items-center gap-2">
          {onSwap && (
            <button type="button" onClick={onSwap} className={cx(ui.button, ui.wood)}>
              <ActionIcon action="swap" />
              Trocar de modelo
            </button>
          )}
          <div className="ml-auto flex gap-2">
            <button type="button" onClick={onClose} className={cx(ui.button, ui.wood)}>
              Agora não
            </button>
            <button
              type="button"
              onClick={() => onConfirm(level)}
              disabled={pending || locked || !affordable}
              className={cx(ui.button, ui.gold)}
            >
              Evoluir <PriceTag {...price} />
            </button>
          </div>
        </div>
      </DialogCard>
    </Modal>
  );
}

function Stage({ furniture }: { furniture: Furniture }) {
  return (
    <span className="flex flex-col items-center text-sm font-semibold">
      <FurnitureArt furniture={furniture} />
      Nível {furniture.stove?.level}
    </span>
  );
}
