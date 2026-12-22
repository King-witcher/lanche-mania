"use client";

import { ReputationBadge } from "@/modules/dining/client";
import { formatCoins } from "@/modules/economy/client";
import { LogoutButton } from "@/modules/identity/client";
import { XpBar } from "@/modules/progression/client";
import { GAME_TITLE } from "@/shared/config/game";
import type { GameSnapshot } from "../../application/snapshot";
import { cx, ui } from "../theme";
import { CurrencyIcon } from "./currency";
import { MusicToggle } from "./music-toggle";

type TopBarProps = {
  snapshot: GameSnapshot;
  pending: boolean;
  music: { enabled: boolean; toggle: () => void };
};

export function TopBar({ snapshot, pending, music }: TopBarProps) {
  const { wallet, progress, dining, player } = snapshot;
  return (
    <header className="pointer-events-none absolute inset-x-0 top-0 z-20 flex flex-wrap items-start gap-2 p-2 sm:p-3">
      <div className={cx(ui.panel, "pointer-events-auto flex flex-wrap items-center gap-x-4 gap-y-2 px-3 py-2")}>
        <div className="leading-tight">
          <h1 className="text-lg font-black tracking-tight text-[#c8603a]">{GAME_TITLE}</h1>
          <p className="max-w-40 truncate text-xs text-[#4a2e1b]/70">{player.displayName}</p>
        </div>
        <XpBar
          level={progress.level}
          xp={progress.xp}
          xpForCurrentLevel={progress.xpForCurrentLevel}
          xpForNextLevel={progress.xpForNextLevel}
        />
      </div>

      <div className="pointer-events-auto flex flex-wrap items-center gap-2">
        <span className={cx(ui.chip, "inline-flex items-center gap-1.5 tabular-nums")} title="Moedas">
          <CurrencyIcon currency="coins" />
          {formatCoins(wallet.coins)}
        </span>
        <span className={cx(ui.chip, "inline-flex items-center gap-1.5 tabular-nums")} title="Grãos de Ouro">
          <CurrencyIcon currency="premium" />
          {formatCoins(wallet.premium)}
        </span>
        <ReputationBadge reputation={dining.reputation} />
        <span className={cx(ui.chip, "tabular-nums")} title="Clientes por hora (calculado pelo servidor)">
          {formatCoins(Math.round(dining.customersPerHour))} clientes/h
        </span>
        {pending && <span className={cx(ui.chip, "animate-pulse")}>Salvando...</span>}
      </div>

      <div className="pointer-events-auto ml-auto flex items-center gap-2">
        <MusicToggle enabled={music.enabled} onToggle={music.toggle} />
        <LogoutButton />
      </div>
    </header>
  );
}
