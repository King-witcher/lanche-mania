"use client";

import { levelRewardFor } from "@/modules/catalog";
import { formatStars, ReputationBadge } from "@/modules/dining/client";
import { formatCoins } from "@/modules/economy/client";
import { XpBar } from "@/modules/progression/client";
import { GAME_TITLE } from "@/shared/config/game";
import { cafeTitle } from "../../application/cafe-title";
import type { GameSnapshot } from "../../application/snapshot";
import { xpLeftText } from "../level-up/xp-left-text";
import { cx, ui } from "../theme";
import { CurrencyIcon } from "./currency";
import { CurrencyExplainer } from "./explain/currency-explainer";
import { CustomersExplainer } from "./explain/customers-explainer";
import { ReputationExplainer } from "./explain/reputation-explainer";
import { FullscreenToggle } from "./fullscreen-toggle";
import { InfoPopover } from "./info-popover";
import { MusicToggle } from "./music-toggle";
import { ProfileButton } from "./profile-button";

const chipButton = "gm-chip h-9 pr-2 pl-1 text-base sm:h-10 sm:pr-3 sm:text-lg tabular-nums hover:brightness-105";

type TopBarProps = {
  snapshot: GameSnapshot;
  nowMs: number;
  pending: boolean;
  music: { enabled: boolean; toggle: () => void };
  onProfile: () => void;
  onLevels: () => void;
};

/** How the café is doing on the left, straight over the scene; the round controls on the right. */
export function TopBar({ snapshot, nowMs, pending, music, onProfile, onLevels }: TopBarProps) {
  const { wallet, progress, dining, xpBoost } = snapshot;
  const boosted = xpBoost.servingsLeft > 0;
  const premiumPerLevel = levelRewardFor(progress.level + 1).premium;
  return (
    <header className="pointer-events-none relative z-10 flex flex-wrap items-start gap-2 p-2 sm:p-3">
      <h1 className="sr-only">{GAME_TITLE}</h1>
      <div data-hud className="pointer-events-auto relative pt-3">
        <p className="gm-title gm-outlined pointer-events-none absolute top-0 left-16 z-10 max-w-36 truncate px-0.5 leading-tight sm:max-w-56 sm:text-lg">
          {cafeTitle(snapshot.player)}
        </p>
        <InfoPopover
          label={xpLabel(progress, boosted)}
          triggerClassName="rounded-full text-left hover:brightness-105"
          fit
          onOpen={onLevels}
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
          <p className="font-semibold tabular-nums">
            {xpLeftText(progress)} para o nível {progress.level + 1}
          </p>
        </InfoPopover>
      </div>

      <div data-hud className="pointer-events-auto flex flex-wrap items-center gap-1 max-lg:order-1 sm:gap-2 lg:pt-6">
        <InfoPopover
          label={`Moedas: ${formatCoins(wallet.coins)}. Como ganhar`}
          triggerClassName={chipButton}
          fit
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
          label={`Diamantes: ${formatCoins(wallet.premium)}. Como ganhar`}
          triggerClassName={chipButton}
          fit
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
          fit
          trigger={<ReputationBadge reputation={dining.reputation} />}
        >
          <ReputationExplainer dining={dining} nowMs={nowMs} />
        </InfoPopover>
        <InfoPopover
          label={`${formatCoins(Math.round(dining.customersPerHour))} clientes por hora. Como é calculado e quanto a comida dura`}
          triggerClassName={chipButton}
          align="right"
          trigger={
            <>
              <span aria-hidden className="gm-icon gm-icon-customers size-7 sm:size-8" />
              {formatCoins(Math.round(dining.customersPerHour))}/h
            </>
          }
        >
          <CustomersExplainer snapshot={snapshot} nowMs={nowMs} />
        </InfoPopover>
        {pending && <span className={cx(ui.chip, "animate-pulse max-sm:absolute max-sm:top-full max-sm:right-2")}>Salvando...</span>}
      </div>

      <div data-hud className="pointer-events-auto ml-auto flex items-center gap-1 sm:gap-2 lg:pt-5.5">
        <MusicToggle enabled={music.enabled} onToggle={music.toggle} />
        <FullscreenToggle />
        <ProfileButton player={snapshot.player} onOpen={onProfile} />
      </div>
    </header>
  );
}

/** The button's name replaces what the bar shows, so it carries the numbers too. */
function xpLabel({ level, xp, xpForNextLevel }: GameSnapshot["progress"], boosted: boolean): string {
  return `Nível ${level}: ${formatCoins(xp)} de ${formatCoins(xpForNextLevel)} XP${boosted ? ", em dobro agora" : ""}. Ver o que cada nível libera`;
}
