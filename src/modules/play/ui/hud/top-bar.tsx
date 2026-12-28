"use client";

import { levelRewardFor } from "@/modules/catalog";
import { formatStars, ReputationBadge } from "@/modules/dining/client";
import { formatCoins } from "@/modules/economy/client";
import { GAME_TITLE } from "@/shared/config/game";
import { shortNumber } from "@/shared/format/short-number";
import { cafeTitle } from "../../application/cafe-title";
import type { GameSnapshot } from "../../application/contracts/snapshot";
import { KitchenClock } from "../kitchen-times/kitchen-clock";
import { xpLeftText } from "../level-up/xp-left-text";
import { hallFacts } from "../state/hall-facts";
import { cx, ui } from "../theme";
import { CurrencyIcon } from "../kit/currency";
import { CurrencyExplainer } from "./explain/currency-explainer";
import { CustomersExplainer } from "./explain/customers-explainer";
import { ReputationExplainer } from "./explain/reputation-explainer";
import { FullscreenToggle } from "./fullscreen-toggle";
import { InfoPopover } from "../kit/info-popover";
import { LevelSign } from "./level-sign";
import { PlayerMenu } from "./player-menu";
import type { SoundControls } from "./sound-switches";

/** Smaller on the narrowest phones, where the four would take two lines. */
const chipButton =
  "gm-chip h-9 pr-2 pl-1 text-base max-[380px]:gap-1 max-[380px]:pr-1.5 max-[380px]:text-sm sm:h-10 sm:pr-3 sm:text-lg tabular-nums hover:brightness-105";

type TopBarProps = {
  snapshot: GameSnapshot;
  /** A beginner has no clock yet: the mission card already counts the time. */
  hasClock: boolean;
  pending: boolean;
  sound: SoundControls;
  onEditProfile: () => void;
  onShare: () => void;
  onNews: () => void;
  onLevels: () => void;
};

/** How the café is doing on the left, straight over the scene; the full screen and the player's menu on the right. */
export function TopBar({ snapshot, hasClock, pending, sound, onEditProfile, onShare, onNews, onLevels }: TopBarProps) {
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
          label={`Nota da casa: ${formatStars(dining.reputation)} estrelas, ${comingPerHour} clientes por hora. Como funciona`}
          triggerClassName="rounded-full hover:brightness-95"
          align="right"
          trigger={<ReputationBadge reputation={dining.reputation} />}
        >
          <ReputationExplainer snapshot={snapshot} />
          <CustomersExplainer snapshot={snapshot} />
        </InfoPopover>
        {hasClock && <KitchenClock snapshot={snapshot} className={chipButton} />}
        {pending && <span className={cx(ui.chip, "animate-pulse max-sm:absolute max-sm:top-full max-sm:right-2")}>Salvando...</span>}
      </div>

      <div data-hud className="pointer-events-auto ml-auto flex items-center gap-1 sm:gap-2 lg:pt-5.5">
        <FullscreenToggle />
        <PlayerMenu player={snapshot.player} sound={sound} onEditProfile={onEditProfile} onShare={onShare} onNews={onNews} />
      </div>
    </header>
  );
}
