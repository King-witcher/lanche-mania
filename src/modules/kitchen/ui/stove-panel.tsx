"use client";

import Image from "next/image";
import { findRecipe } from "@/modules/catalog";
import type { StoveView } from "../application/views";
import { formatDuration } from "./format-duration";
import {
  cookProgress,
  currentPrepStep,
  msUntilReady,
  msUntilSpoiled,
  rushCostAt,
  stoveStatusAt,
} from "./stove-timing";

export type StovePanelProps = {
  stove: StoveView;
  /** Current time in ms epoch, already corrected by the server clock offset. */
  nowMs: number;
  /** Player's Diamantes balance, to enable or disable rushing. */
  premium: number;
  /** True while an action is in flight, to avoid double clicks. */
  pending?: boolean;
  /** False when every counter holds another dish, so a ready one is stuck here. */
  hasCounter: boolean;
  onOpenRecipes: () => void;
  onPrepStep: () => void;
  onRush: () => void;
  onServe: () => void;
  onClean: () => void;
  /** Asks to throw the dish away; the screen confirms first. */
  onDiscard: () => void;
  /** Goes to the layout editor with this stove selected. */
  onEdit: () => void;
  /** Offers the next level of this stove. Without it, the stove is at its last one. */
  onUpgrade?: () => void;
  onClose: () => void;
};

const STATUS_LABEL = {
  empty: "Fogão livre",
  preparing: "Preparando",
  cooking: "Cozinhando",
  ready: "Pronto!",
  spoiled: "Estragou",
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
        {props.onUpgrade && (
          <div className="mt-2">
            <ActionButton label="Evoluir fogão" onClick={props.onUpgrade} tone="muted" />
          </div>
        )}
        <div className="mt-2">
          <ActionButton label="Mover, guardar ou vender" onClick={props.onEdit} tone="muted" />
        </div>
      </div>
    </section>
  );
}

type BodyProps = StovePanelProps & { status: keyof typeof STATUS_LABEL };

function StoveBody({ status, stove, nowMs, premium, pending, hasCounter, ...on }: BodyProps) {
  switch (status) {
    case "empty":
      return <ActionButton label="Escolher receita" onClick={on.onOpenRecipes} pending={pending} />;

    case "preparing": {
      const step = currentPrepStep(stove);
      return (
        <>
          {step && (
            <p className="mb-2 text-sm font-semibold text-[#4a2e1b]/80">
              Etapa {step.number} de {step.total}
            </p>
          )}
          <ActionButton label={step?.label ?? "Preparar"} onClick={on.onPrepStep} pending={pending} />
        </>
      );
    }

    case "cooking": {
      const cost = rushCostAt(stove, nowMs) ?? 1;
      return (
        <>
          <ProgressBar value={cookProgress(stove, nowMs) ?? 0} />
          <p className="my-2 text-sm font-semibold text-[#4a2e1b]/80">
            Pronto em {formatDuration(msUntilReady(stove, nowMs) ?? 0)}
          </p>
          <ActionButton
            label={`Apressar (${cost} ${cost === 1 ? "Diamante" : "Diamantes"})`}
            onClick={on.onRush}
            pending={pending}
            disabled={premium < cost}
            tone="gold"
          />
          <DiscardButton onClick={on.onDiscard} pending={pending} />
        </>
      );
    }

    case "ready":
      return (
        <>
          <p className="mb-2 text-sm font-semibold text-[#4a2e1b]/80">
            Estraga em {formatDuration(msUntilSpoiled(stove, nowMs) ?? 0)}
          </p>
          {!hasCounter && (
            <p className="mb-2 text-sm font-semibold text-[#a93632]">
              Todos os balcões estão com outro prato. Espere um esvaziar, compre outro ou jogue este fora.
            </p>
          )}
          <ActionButton label="Servir no balcão" onClick={on.onServe} pending={pending} disabled={!hasCounter} />
          <DiscardButton onClick={on.onDiscard} pending={pending} />
        </>
      );

    case "spoiled":
      return (
        <>
          <p className="mb-2 text-sm font-semibold text-[#a93632]">O prato passou do ponto e foi perdido.</p>
          <ActionButton label="Limpar fogão" onClick={on.onClean} pending={pending} tone="muted" />
        </>
      );
  }
}

function DiscardButton({ onClick, pending }: Pick<ActionButtonProps, "onClick" | "pending">) {
  return (
    <div className="mt-2">
      <ActionButton label="Jogar fora" onClick={onClick} pending={pending} tone="muted" />
    </div>
  );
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

const TONES = {
  primary: "gm-btn-primary",
  gold: "gm-btn-gold",
  muted: "",
} as const;

type ActionButtonProps = {
  label: string;
  onClick: () => void;
  pending?: boolean;
  disabled?: boolean;
  tone?: keyof typeof TONES;
};

function ActionButton({ label, onClick, pending, disabled, tone = "primary" }: ActionButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={pending || disabled}
      className={`gm-btn w-full py-2 text-base ${TONES[tone]}`}
    >
      {label}
    </button>
  );
}
