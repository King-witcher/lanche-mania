"use client";

import Link from "next/link";
import { ReputationBadge } from "@/modules/dining/client";
import { formatCoins } from "@/modules/economy/client";
import type { VisitSnapshot } from "../../application/visit-snapshot";
import { cafeTitle } from "../../application/cafe-title";
import { CurrencyIcon } from "../hud/currency";
import { FullscreenToggle } from "../hud/fullscreen-toggle";
import { MusicToggle } from "../hud/music-toggle";
import { Portrait } from "../hud/portrait";
import { avatarArt } from "../scene/actor-art";
import { cx, ui } from "../theme";
import { refillText } from "./refill-text";

type VisitTopBarProps = {
  snapshot: VisitSnapshot;
  nowMs: number;
  pending: boolean;
  music: { enabled: boolean; toggle: () => void };
};

/** Whose café this is, plus what the VISITOR has: coins, appetite and helps left for this host. */
export function VisitTopBar({ snapshot, nowMs, pending, music }: VisitTopBarProps) {
  const { host, dining, visitor, allowance } = snapshot;
  const appetiteTitle =
    allowance.appetiteLeft < allowance.appetiteMax
      ? `Porções que você ainda pode comer nos vizinhos. Parte dele volta ${refillText(allowance.appetiteRefillAt, nowMs)}.`
      : "Porções que você ainda pode comer nos vizinhos (todos juntos, nas últimas 24 horas).";
  const helpsTitle =
    allowance.helpsLeft < allowance.helpsMax
      ? `Ajudas para ${host.displayName}. Mais uma ${refillText(allowance.helpsRefillAt, nowMs)}.`
      : `Ajudas que você pode dar a ${host.displayName} a cada 24 horas.`;

  return (
    <header className="pointer-events-none absolute inset-x-0 top-0 z-20 flex flex-wrap items-start gap-2 p-2 sm:p-3">
      <div className={cx(ui.panel, "pointer-events-auto flex flex-wrap items-center gap-x-4 gap-y-1 px-2 py-1.5")}>
        <div className="flex items-center gap-2">
          <Portrait art={avatarArt(host.avatarKey)} />
          <div className="leading-tight">
            <h1 className="max-w-64 truncate gm-title text-xl text-[#b0502c]">{cafeTitle(host)}</h1>
            <p className="text-xs text-[#4a2e1b]/70">
              {host.displayName} · nível {host.level}
            </p>
          </div>
        </div>
        <ReputationBadge reputation={dining.reputation} />
      </div>

      <div className="pointer-events-auto flex flex-wrap items-center gap-2">
        <span className={cx(ui.chip, "inline-flex items-center gap-1.5 tabular-nums")} title="Suas moedas">
          <CurrencyIcon currency="coins" />
          {formatCoins(visitor.wallet.coins)}
        </span>
        <span className={cx(ui.chip, "tabular-nums")} title={appetiteTitle}>
          Apetite: {allowance.appetiteLeft}/{allowance.appetiteMax}
          {allowance.appetiteLeft === 0 && ` · volta ${refillText(allowance.appetiteRefillAt, nowMs)}`}
        </span>
        <span className={cx(ui.chip, "tabular-nums")} title={helpsTitle}>
          Ajudas: {allowance.helpsLeft}/{allowance.helpsMax}
        </span>
        {pending && <span className={cx(ui.chip, "animate-pulse")}>Salvando...</span>}
      </div>

      <div className="pointer-events-auto ml-auto flex items-center gap-2">
        <MusicToggle enabled={music.enabled} onToggle={music.toggle} />
        <FullscreenToggle />
        <Link href="/play" className={cx(ui.button, ui.primary)}>
          Voltar para a minha lanchonete
        </Link>
      </div>
    </header>
  );
}
