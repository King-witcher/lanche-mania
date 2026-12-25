"use client";

import { levelRewardFor } from "@/modules/catalog";
import { formatStars, ReputationBadge } from "@/modules/dining/client";
import { formatCoins } from "@/modules/economy/client";
import { GAME_TITLE } from "@/shared/config/game";
import { shortNumber } from "@/shared/format/short-number";
import { cafeTitle } from "../../application/cafe-title";
import type { GameSnapshot } from "../../application/snapshot";
import { xpLeftText } from "../level-up/xp-left-text";
import { hallFacts } from "../state/hall-facts";
import { cx, ui } from "../theme";
import { CurrencyIcon } from "./currency";
import { CurrencyExplainer } from "./explain/currency-explainer";
import { CustomersExplainer } from "./explain/customers-explainer";
import { ReputationExplainer } from "./explain/reputation-explainer";
import { FullscreenToggle } from "./fullscreen-toggle";
import { InfoPopover } from "./info-popover";
import { LevelSign } from "./level-sign";
import { SoundMenu, type SoundControls } from "./sound-menu";
import { ProfileButton } from "./profile-button";

const chipButton = "gm-chip h-9 pr-2 pl-1 text-base sm:h-10 sm:pr-3 sm:text-lg tabular-nums hover:brightness-105";

type TopBarProps = {
  snapshot: GameSnapshot;
  nowMs: number;
  pending: boolean;
  sound: SoundControls;
  onProfile: () => void;
  onLevels: () => void;
};

/** How the café is doing on the left, straight over the scene; the round controls on the right. */
export function TopBar({ snapshot, nowMs, pending, sound, onProfile, onLevels }: TopBarProps) {
  const { wallet, progress, dining, xpBoost } = snapshot;
  const boosted = xpBoost.servingsLeft > 0;
  const premiumPerLevel = levelRewardFor(progress.level + 1).premium;
  const comingPerHour = formatCoins(Math.round(hallFacts(snapshot).comingPerHour));
  return (
    <header className="pointer-events-none relative z-10 flex flex-wrap items-start gap-2 p-2 sm:p-3">
      <h1 className="sr-only">{GAME_TITLE}</h1>
      <div data-hud className="pointer-events-auto">
        <LevelSign title={cafeTitle(snapshot.player)} progress={progress} boosted={boosted} hint="Ver o que cada nível libera" onOpen={onLevels}>
          <p className="font-semibold tabular-nums">
            {xpLeftText(progress)} para o nível {progress.level + 1}
          </p>
        </LevelSign>
      </div>

      <div data-hud className="pointer-events-auto flex flex-wrap items-center gap-1 max-lg:order-1 sm:gap-2 lg:pt-6">
        <InfoPopover
          label={`Moedas: ${formatCoins(wallet.coins)}. Como ganhar`}
          triggerClassName={chipButton}
          fit
          trigger={
            <>
              <CurrencyIcon currency="coins" className="size-7 sm:size-8" />
              {shortNumber(wallet.coins)}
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
          label={`Nota da casa: ${formatStars(dining.reputation)} estrelas. Como funciona`}
          triggerClassName="rounded-full hover:brightness-95"
          align="right"
          trigger={<ReputationBadge reputation={dining.reputation} />}
        >
          <ReputationExplainer snapshot={snapshot} nowMs={nowMs} />
        </InfoPopover>
        <InfoPopover
          label={`${comingPerHour} clientes por hora. Como é calculado e quanto a comida dura`}
          triggerClassName={chipButton}
          align="right"
          trigger={
            <>
              <span aria-hidden className="gm-icon gm-icon-customers size-7 sm:size-8" />
              {comingPerHour}/h
            </>
          }
        >
          <CustomersExplainer snapshot={snapshot} nowMs={nowMs} />
        </InfoPopover>
        {pending && <span className={cx(ui.chip, "animate-pulse max-sm:absolute max-sm:top-full max-sm:right-2")}>Salvando...</span>}
      </div>

      <div data-hud className="pointer-events-auto ml-auto flex items-center gap-1 sm:gap-2 lg:pt-5.5">
        <SoundMenu {...sound} />
        <FullscreenToggle />
        <ProfileButton player={snapshot.player} onOpen={onProfile} />
      </div>
    </header>
  );
}
