"use client";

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
  /** Player's Grãos de Ouro balance, to enable or disable rushing. */
  premium: number;
  /** True while an action is in flight, to avoid double clicks. */
  pending?: boolean;
  onOpenRecipes: () => void;
  onPrepStep: () => void;
  onRush: () => void;
  onServe: () => void;
  onClean: () => void;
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
    <section className="w-72 rounded-xl bg-white p-4 text-stone-800 shadow-lg">
      <p className="text-xs font-semibold tracking-wide text-stone-500 uppercase">
        {STATUS_LABEL[status]}
      </p>
      <h3 className="mb-3 text-lg font-semibold">{recipe?.name ?? "Nada no fogo"}</h3>
      <StoveBody {...props} status={status} />
    </section>
  );
}

type BodyProps = StovePanelProps & { status: keyof typeof STATUS_LABEL };

function StoveBody({ status, stove, nowMs, premium, pending, ...on }: BodyProps) {
  switch (status) {
    case "empty":
      return <ActionButton label="Escolher receita" onClick={on.onOpenRecipes} pending={pending} />;

    case "preparing": {
      const step = currentPrepStep(stove);
      return (
        <>
          {step && (
            <p className="mb-2 text-sm text-stone-600">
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
          <p className="my-2 text-sm text-stone-600">
            Pronto em {formatDuration(msUntilReady(stove, nowMs) ?? 0)}
          </p>
          <ActionButton
            label={`Apressar (${cost} ${cost === 1 ? "Grão" : "Grãos"} de Ouro)`}
            onClick={on.onRush}
            pending={pending}
            disabled={premium < cost}
            tone="gold"
          />
        </>
      );
    }

    case "ready":
      return (
        <>
          <p className="mb-2 text-sm text-stone-600">
            Estraga em {formatDuration(msUntilSpoiled(stove, nowMs) ?? 0)}
          </p>
          <ActionButton label="Servir no balcão" onClick={on.onServe} pending={pending} />
        </>
      );

    case "spoiled":
      return (
        <>
          <p className="mb-2 text-sm text-red-600">O prato passou do ponto e foi perdido.</p>
          <ActionButton label="Limpar fogão" onClick={on.onClean} pending={pending} tone="muted" />
        </>
      );
  }
}

function ProgressBar({ value }: { value: number }) {
  return (
    <div
      className="h-2 w-full overflow-hidden rounded-full bg-stone-200"
      role="progressbar"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(value * 100)}
    >
      <div className="h-full bg-amber-500 transition-[width]" style={{ width: `${value * 100}%` }} />
    </div>
  );
}

const TONES = {
  primary: "bg-amber-600 text-white enabled:hover:bg-amber-700",
  gold: "bg-yellow-400 text-stone-900 enabled:hover:bg-yellow-500",
  muted: "bg-stone-200 text-stone-800 enabled:hover:bg-stone-300",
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
      className={`w-full rounded-lg px-3 py-2 font-medium disabled:opacity-50 ${TONES[tone]}`}
    >
      {label}
    </button>
  );
}
