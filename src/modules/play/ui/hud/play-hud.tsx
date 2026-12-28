"use client";

import { SUPPLIES } from "@/modules/catalog";
import type { GameSnapshot } from "../../application/contracts/snapshot";
import { BottomBar } from "../edit/bottom-bar";
import { GiftButton } from "../gifts/gift-button";
import type { TutorialStage } from "../guide/tutorial";
import type { Overlay, PanelKind } from "../interaction/overlay";
import type { Mail } from "../letters/use-mail";
import { useOpenEvents } from "../panels/shop/use-open-events";
import type { Say } from "../presence/use-stroll";
import type { Rewards } from "../state/use-rewards";
import type { SeenGoals } from "../state/use-seen-goals";
import { HudCorner } from "./corner-button";
import { EventButton } from "./event-button";
import { ScratchCardButton } from "./scratch-card-button";
import { SpeechBar } from "./speech-bar";
import { Toolbar } from "./toolbar";
import type { SpeechBarApi } from "./use-speech-bar";

type PlayHudProps = {
  snapshot: GameSnapshot;
  tutorial: TutorialStage;
  mail: Mail;
  rewards: Rewards;
  seenGoals: SeenGoals;
  speech: SpeechBarApi;
  onSay: Say;
  /** Nothing over the scene: Enter opens the speech bar. */
  isClear: boolean;
  openPanel: PanelKind | null;
  /** Button the current mission points at. */
  highlight: PanelKind | null;
  onTogglePanel: (panel: PanelKind) => void;
  /** Missing while a beginner has nothing to arrange. */
  onDecorate?: () => void;
  /** Missing until the player has a scratch card. */
  onScratchCard?: () => void;
  setOverlay: (overlay: Overlay) => void;
};

/** The bottom of the screen while playing: the toolbar, and in the corners what waits for the player. */
export function PlayHud(props: PlayHudProps) {
  const {
    snapshot,
    tutorial,
    mail,
    rewards,
    seenGoals,
    speech,
    onSay,
    isClear,
    openPanel,
    highlight,
    onTogglePanel,
    onDecorate,
    onScratchCard,
    setOverlay,
  } = props;
  const { level } = snapshot.progress;
  const isFree = tutorial === "free";
  const openEvents = useOpenEvents(level);
  const events = isFree ? openEvents : undefined;
  return (
    <BottomBar>
      <HudCorner side="left">{onScratchCard && snapshot.loyalty.canStamp && <ScratchCardButton onOpen={onScratchCard} />}</HudCorner>
      <HudCorner side="right">
        {isFree && mail.gifts > 0 && <GiftButton wrapped={mail.wrapped} neighbors={snapshot.neighbors} onOpen={mail.openGift} />}
        {events && (
          <EventButton events={events} onOpen={() => setOverlay({ kind: "panel", panel: "shop", shopSection: events.sections[0].key })} />
        )}
      </HudCorner>
      <div className="relative flex max-w-full min-w-0 justify-center">
        {isFree && <SpeechBar bar={speech} onSay={onSay} shortcut={isClear} />}
        <Toolbar
          openPanel={openPanel}
          missionsBadge={rewards.claimable}
          missionsNews={seenGoals.news.today || seenGoals.news.more}
          newMail={mail.count}
          tutorial={tutorial}
          hasPantry={SUPPLIES.some(({ unlockLevel }) => unlockLevel <= level)}
          highlight={highlight}
          onToggle={onTogglePanel}
          onDecorate={onDecorate}
        />
      </div>
    </BottomBar>
  );
}
