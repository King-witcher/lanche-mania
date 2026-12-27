"use client";

import { useState } from "react";
import { findFurniture, type Furniture, shopKeyOf } from "@/modules/catalog";
import type { GameSnapshot } from "../../application/contracts/snapshot";
import type { SwapInput } from "../action-input";
import { ColorSwatches } from "../color-swatches";
import { offerLabel, swapModelsOf } from "../interaction/piece-offer";
import { cx, ui } from "../theme";
import { dealOf } from "../try-on/try-on";
import { PanelShell } from "../kit/panel-shell";
import { BuyButton } from "../kit/buy-button";
import { DecorChange } from "./shop/decor-value";
import { FurnitureArt } from "../kit/item-art";
import { stoveBonus } from "./stove-bonus";

type SwapDialogProps = {
  snapshot: GameSnapshot;
  itemId: string;
  pending: boolean;
  onConfirm: (swap: SwapInput) => void;
  /** Shows it in the room before anything is paid. */
  onTryOn: (swap: SwapInput) => void;
  onClose: () => void;
};

/** Other models to put in place of a stove, counter, table or chair, where it stands (GDD §8): only that one, or all the equal ones at once. */
export function SwapDialog({ snapshot, itemId, pending, onConfirm, onTryOn, onClose }: SwapDialogProps) {
  const { items } = snapshot.cafe;
  const from = findFurniture(items.find(({ id }) => id === itemId)?.furnitureKey ?? "");
  const isSeating = from?.kind === "table" || from?.kind === "chair";
  // A room full of equal chairs changes together; what cooks or serves, one at a time.
  const [swapsAll, setSwapsAll] = useState(isSeating);
  const models = from ? swapModelsOf(from, snapshot.progress.level) : [];
  if (!from || models.length === 0) return null;

  const equal = items.filter(({ furnitureKey }) => furnitureKey === from.key).length;
  const quantity = swapsAll ? equal : 1;
  const [thisOne, theEqual] = isSeating ? ["Só esta", equal > 2 ? "Todas as" : "As"] : ["Só este", equal > 2 ? "Todos os" : "Os"];
  const scopes = [
    { all: false, label: thisOne },
    { all: true, label: `${theEqual} ${equal} iguais` },
  ];

  return (
    <PanelShell title={offerLabel(from, "swap")} onClose={onClose}>
      {equal > 1 && (
        <div role="group" aria-label="Quais trocar" className="mb-2 flex flex-wrap justify-center gap-1.5">
          {scopes.map(({ all, label }) => (
            <button
              key={label}
              type="button"
              aria-pressed={all === swapsAll}
              onClick={() => setSwapsAll(all)}
              className={cx(ui.button, all === swapsAll ? ui.gold : ui.wood)}
            >
              {label}
            </button>
          ))}
        </div>
      )}
      <p className="text-sm">
        {keepsText(from)} O preço {quantity > 1 && "é o total e "}já desconta a venda do que sai.
      </p>
      <ul className="mt-1">
        {models.map((colors) => (
          <ModelRow
            key={shopKeyOf(colors[0].key)}
            colors={colors}
            swapTo={(toKey) => ({ itemId, fromKey: from.key, toKey, quantity })}
            snapshot={snapshot}
            pending={pending}
            onConfirm={onConfirm}
            onTryOn={onTryOn}
          />
        ))}
      </ul>
    </PanelShell>
  );
}

/** What stays as it is, whatever the model; of the plain stove, also what gets better. */
function keepsText({ kind, stove }: Furniture): string {
  if (kind === "counter") return "A comida e o tempero continuam no balcão.";
  if (stove?.level === 0) {
    return `Cada prato: ${stoveBonus(1)} que no fogão simples. Os ingredientes acompanham as porções. O que está no fogo continua. Depois, evolui até o nível 3.`;
  }
  return stove ? "O prato continua no fogo, e o fogão mantém o nível." : "";
}

type ModelRowProps = Pick<SwapDialogProps, "snapshot" | "pending" | "onConfirm" | "onTryOn"> & {
  /** The same model in each color there is to choose. */
  colors: readonly Furniture[];
  swapTo: (toKey: string) => SwapInput;
};

function ModelRow({ colors, swapTo, snapshot, pending, onConfirm, onTryOn }: ModelRowProps) {
  const [chosenKey, setChosenKey] = useState(colors[0].key);
  // The color the piece has just taken is no longer one to choose.
  const model = colors.find(({ key }) => key === chosenKey) ?? colors[0];
  const swap = swapTo(model.key);
  const deal = dealOf({ kind: "swap", swap }, snapshot);
  if (!deal) return null;
  const { name, verb, price, decor, label, problem } = deal;

  return (
    <li className="flex items-center gap-2 border-b border-dashed border-[#4a2e1b]/25 py-1.5 last:border-b-0">
      <FurnitureArt furniture={model} />
      <div className="flex min-w-0 flex-1 flex-col items-start gap-1.5">
        <p className="gm-title leading-tight">
          {model.name} <DecorChange points={decor} />
        </p>
        {model.color && <ColorSwatches pieces={colors} current={model.key} label={model.name} onChoose={({ key }) => setChosenKey(key)} />}
        <div className="flex flex-wrap gap-1.5">
          <button type="button" onClick={() => onTryOn(swap)} aria-label={`Ver ${name} na sala`} className={cx(ui.button, ui.wood)}>
            Ver na sala
          </button>
          <BuyButton price={price} affordable={!problem} disabled={pending} label={label} className="w-auto!" onBuy={() => onConfirm(swap)}>
            {verb}
          </BuyButton>
        </div>
      </div>
    </li>
  );
}
