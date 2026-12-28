"use client";

import Image from "next/image";
import type { ReactNode } from "react";
import { findRecipe } from "@/modules/catalog";
import type { StoveView } from "../application/views";
import type { Pantry } from "../domain/pantry";
import type { RushAmount } from "../domain/stove-status";
import { formatDuration } from "./format-duration";
import { PotionRow } from "./potion-row";
import { RushRow } from "./rush-row";
import {
  cookProgress,
  msUntilReady,
  stoveStatusAt,
} from "./stove-timing";

export type StovePanelProps = {
  stove: StoveView;
  /** Current time in ms epoch, already corrected by the server clock offset. */
  nowMs: number;
  /** Player's Diamantes balance, to enable or disable rushing. */
  premium: number;
  pantry: Pantry;
  /** True while an action is in flight, to avoid double clicks. */
  pending?: boolean;
  /** False when every counter holds another dish, so a ready one is stuck here. */
  hasCounter: boolean;
  onOpenRecipes: () => void;
  onRush: (amount: RushAmount) => void;
  onPotion: (potionKey: string) => void;
  /** Goes to where potions are sold. Without it, the player cannot buy any yet. */
  onBuyPotions?: () => void;
  onServe: () => void;
  /** What can be done with the stove itself, or to be rid of the dish, whatever its status: a row at the bottom. */
  tools?: ReactNode;
  onClose: () => void;
};

const STATUS_LABEL = {
  empty: "Fogão livre",
  cooking: "Cozinhando",
  ready: "Pronto!",
} as const;

export function StovePanel(props: StovePanelProps) {
  const { stove, nowMs } = props;
  const status = stoveStatusAt(stove, nowMs);
  const recipe = stove.recipeKey ? findRecipe(stove.recipeKey) : undefined;

  return (
    <section className="gm-frame-wood gm-pop relative w-80">
      <h2 className="gm-ribbon gm-sign-title">{STATUS_LABEL[status]}</h2>
      <button type="button" onClick={props.onClose} aria-label="Fechar" className="gm-icon-btn gm-sign-close">
        <span aria-hidden className="gm-icon gm-icon-close block size-10" />
      </button>
      <div className="flex flex-col items-center px-2 pt-5 pb-3 text-center">
        {recipe?.visual.sprite && (
          <Image src={recipe.visual.sprite} alt="" width={96} height={96} unoptimized className="size-24 object-contain" />
        )}
        <h3 className="gm-title text-xl">{recipe?.name ?? "Nada no fogo"}</h3>
      </div>
      <div className="px-2 pb-2 text-center">
        <StoveBody {...props} status={status} />
        {props.tools && <div className="mt-2 flex justify-center">{props.tools}</div>}
      </div>
    </section>
  );
}

type BodyProps = StovePanelProps & { status: keyof typeof STATUS_LABEL };

function StoveBody({ status, stove, nowMs, premium, pantry, pending, hasCounter, ...on }: BodyProps) {
  switch (status) {
    case "empty":
      return <ActionButton label="Escolher receita" onClick={on.onOpenRecipes} pending={pending} />;

    case "cooking":
      return (
        <>
          <ProgressBar value={cookProgress(stove, nowMs) ?? 0} />
          <p className="my-2 text-sm font-semibold text-[#4a2e1b]/80">
            Pronto em {formatDuration(msUntilReady(stove, nowMs) ?? 0)}
            {stove.potionKey !== null && " · com poção"}
          </p>
          <RushRow stove={stove} nowMs={nowMs} premium={premium} pending={pending} onRush={on.onRush} />
          <PotionRow stove={stove} nowMs={nowMs} pantry={pantry} pending={pending} onPotion={on.onPotion} onBuyPotions={on.onBuyPotions} />
        </>
      );

    case "ready":
      return (
        <>
          {!hasCounter && (
            <p className="mb-2 text-sm font-semibold text-[#a93632]">
              Todos os balcões estão com outro prato. Espere um esvaziar, compre outro ou jogue este fora.
            </p>
          )}
          <ActionButton label="Servir no balcão" onClick={on.onServe} pending={pending} disabled={!hasCounter} />
        </>
      );
  }
}

function ProgressBar({ value }: { value: number }) {
  return (
    <div
      className="gm-bar"
      role="progressbar"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(value * 100)}
    >
      <div className="gm-bar-fill" style={{ width: `${value * 100}%` }} />
    </div>
  );
}

type ActionButtonProps = {
  label: string;
  onClick: () => void;
  pending?: boolean;
  disabled?: boolean;
};

function ActionButton({ label, onClick, pending, disabled }: ActionButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={pending || disabled}
      className="gm-btn gm-btn-primary w-full py-2 text-base"
    >
      {label}
    </button>
  );
}
