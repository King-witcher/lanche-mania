"use client";

import Image from "next/image";
import { levelRewardFor } from "@/modules/catalog";
import { formatStars, ReputationBadge } from "@/modules/dining/client";
import { formatCoins } from "@/modules/economy/client";
import { LogoutButton } from "@/modules/identity/client";
import { XpBar } from "@/modules/progression/client";
import { GAME_TITLE } from "@/shared/config/game";
import type { GameSnapshot } from "../../application/snapshot";
import { cx, ui } from "../theme";
import { CurrencyIcon } from "./currency";
import { CurrencyExplainer } from "./explain/currency-explainer";
import { CustomersExplainer } from "./explain/customers-explainer";
import { NextLevelExplainer } from "./explain/next-level-explainer";
import { ReputationExplainer } from "./explain/reputation-explainer";
import { InfoPopover } from "./info-popover";
import { MusicToggle } from "./music-toggle";

const chipButton = "gm-chip h-9 pr-2 pl-1 text-base sm:h-10 sm:pr-3 sm:text-lg tabular-nums hover:brightness-105";

type TopBarProps = {
  snapshot: GameSnapshot;
  pending: boolean;
  music: { enabled: boolean; toggle: () => void };
};

export function TopBar({ snapshot, pending, music }: TopBarProps) {
  const { wallet, progress, dining, xpBoost } = snapshot;
  const boosted = xpBoost.servingsLeft > 0 && progress.xpForNextLevel !== null;
  const premiumPerLevel = levelRewardFor(progress.level + 1).premium;
  return (
    <header className="pointer-events-none relative z-10 flex flex-wrap items-start gap-2 p-2 sm:p-3">
      <div data-hud className={cx(ui.panel, "gm-frame-thin pointer-events-auto flex items-center gap-x-3 px-1")}>
        <div className="hidden sm:block">
          <h1>
            <Image src="/ui/logo.png" alt={GAME_TITLE} width={104} height={64} unoptimized preload className="h-16 w-auto" />
          </h1>
        </div>
        <InfoPopover
          label={xpLabel(progress, boosted)}
          triggerClassName="rounded-xl text-left hover:brightness-95"
          trigger={
            <XpBar
              level={progress.level}
              xp={progress.xp}
              xpForCurrentLevel={progress.xpForCurrentLevel}
              xpForNextLevel={progress.xpForNextLevel}
              boosted={boosted}
            />
          }
        >
          <NextLevelExplainer progress={progress} xpBoost={xpBoost} />
        </InfoPopover>
      </div>

      <div data-hud className="pointer-events-auto order-1 flex flex-wrap items-center gap-1 sm:order-none sm:gap-2">
        <InfoPopover
          label={`Moedas: ${formatCoins(wallet.coins)}. Como funcionam`}
          triggerClassName={chipButton}
          trigger={
            <>
              <CurrencyIcon currency="coins" className="size-7 sm:size-8" />
              {formatCoins(wallet.coins)}
            </>
          }
        >
          <CurrencyExplainer currency="coins" premiumPerLevel={premiumPerLevel} />
        </InfoPopover>
        <InfoPopover
          label={`Diamantes: ${formatCoins(wallet.premium)}. Como funcionam`}
          triggerClassName={chipButton}
          trigger={
            <>
              <CurrencyIcon currency="premium" className="size-7 sm:size-8" />
              {formatCoins(wallet.premium)}
            </>
          }
        >
          <CurrencyExplainer currency="premium" premiumPerLevel={premiumPerLevel} />
        </InfoPopover>
        <InfoPopover
          label={`Reputação: ${formatStars(dining.reputation)} estrelas. Como funciona`}
          triggerClassName="rounded-full hover:brightness-95"
          align="right"
          trigger={<ReputationBadge reputation={dining.reputation} />}
        >
          <ReputationExplainer snapshot={snapshot} />
        </InfoPopover>
        <InfoPopover
          label={`${formatCoins(Math.round(dining.customersPerHour))} clientes por hora. Como é calculado`}
          triggerClassName={chipButton}
          align="right"
          trigger={
            <>
              <span aria-hidden className="gm-icon gm-icon-customers size-7 sm:size-8" />
              {formatCoins(Math.round(dining.customersPerHour))}/h
            </>
          }
        >
          <CustomersExplainer snapshot={snapshot} />
        </InfoPopover>
        {pending && <span className={cx(ui.chip, "animate-pulse")}>Salvando...</span>}
      </div>

      <div data-hud className="pointer-events-auto ml-auto flex items-center gap-2">
        <MusicToggle enabled={music.enabled} onToggle={music.toggle} />
        <LogoutButton className="gm-chip gm-icon-btn h-11 px-3 text-base" />
      </div>
    </header>
  );
}

/** The button's name replaces what the bar shows, so it carries the numbers too. */
function xpLabel({ level, xp, xpForNextLevel }: GameSnapshot["progress"], boosted: boolean): string {
  if (xpForNextLevel === null) return `Nível ${level}, o máximo`;
  return `Nível ${level}: ${formatCoins(xp)} de ${formatCoins(xpForNextLevel)} XP${boosted ? ", em dobro agora" : ""}. O que o próximo nível libera`;
}
