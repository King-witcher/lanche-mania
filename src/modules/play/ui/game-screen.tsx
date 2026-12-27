"use client";

import { useRouter } from "next/navigation";
import { useCallback, useMemo, useRef, useState } from "react";
import { SUPPLIES } from "@/modules/catalog";
import { destinationOf } from "@/modules/social/client";
import type { GameSnapshot } from "../application/snapshot";
import { useBackgroundMusic } from "./audio/use-background-music";
import { playCash, useSoundEffects } from "./audio/use-sound-effects";
import { BottomBar } from "./edit/bottom-bar";
import { EditHud } from "./edit/edit-hud";
import { GiftButton } from "./gifts/gift-button";
import { mailText, wrappedGifts } from "./gifts/gift-text";
import { useGiftNews } from "./gifts/use-gift-news";
import { currentGuide } from "./guide/current-guide";
import { GuideBalloon } from "./guide/guide-balloon";
import { guideItemId, guideOverlay, guidePanel } from "./guide/guide-target";
import { MissionCard } from "./guide/mission-card";
import { canEditPiece, tutorialStage } from "./guide/tutorial";
import { ClickHoverTip } from "./hud/click-hover-tip";
import { HudCorner } from "./hud/corner-button";
import { CounterHoverTip } from "./hud/counter-hover-tip";
import { EventButton } from "./hud/event-button";
import { HandBar } from "./hud/hand-bar";
import { PieceHoverTip } from "./hud/piece-hover-tip";
import { ScratchCardButton } from "./hud/scratch-card-button";
import { SpeechBar } from "./hud/speech-bar";
import { StoveHoverTip } from "./hud/stove-hover-tip";
import { ToastStack } from "./hud/toast-stack";
import { Toolbar } from "./hud/toolbar";
import { TopBar } from "./hud/top-bar";
import { useSpeechBar } from "./hud/use-speech-bar";
import { isDraft, isMoot, type Overlay, type PanelKind } from "./interaction/overlay";
import { canEmpty } from "./interaction/served-dishes";
import { useEditKeys } from "./interaction/use-edit-keys";
import { useKitchenActions } from "./interaction/use-kitchen-actions";
import { useKitchenQueue } from "./interaction/use-kitchen-queue";
import { useLayoutActions } from "./interaction/use-layout-actions";
import { useLayoutQueue } from "./interaction/use-layout-queue";
import { useOpenAtPress } from "./interaction/use-open-at-press";
import { useOverlayDismiss } from "./interaction/use-overlay-dismiss";
import { useSceneHandlers } from "./interaction/use-scene-handlers";
import { useScreenMode } from "./interaction/use-screen-mode";
import { useSupplyInHand } from "./interaction/use-supply-in-hand";
import { unreadLetters } from "./letters/letter-text";
import { useLetterNews } from "./letters/use-letter-news";
import { alreadyHasIn } from "../application/level-unlocks";
import { LevelUpDialog } from "./level-up/level-up-dialog";
import { useLevelUp } from "./level-up/use-level-up";
import { OpenOverlay } from "./overlays/open-overlay";
import { LoyaltyDialog } from "./panels/loyalty-dialog";
import { eventGroup } from "./panels/shop/sections";
import { useOwnStroll } from "./presence/use-own-stroll";
import { SceneCanvas } from "./scene/scene-canvas";
import { MAILBOX_ID, ME_ID, type SceneHandle } from "./scene/types";
import { RefundDialog } from "./refund/refund-dialog";
import { useRefundNotice } from "./refund/use-refund-notice";
import { cityNeighbors } from "./state/city-neighbors";
import { expansionOffer } from "./state/expansion-offer";
import { customersSeen } from "./state/hall-guests";
import { useDailyCard } from "./state/use-daily-card";
import { useGame } from "./state/use-game";
import { useRewards } from "./state/use-rewards";
import { useSeenGoals } from "./state/use-seen-goals";
import { cx } from "./theme";
import { withTryOn } from "./try-on/try-on";
import { TryOnBar } from "./try-on/try-on-bar";
import { useTryOn } from "./try-on/use-try-on";
import { visitHref } from "./visit-href";
import { useWhatsNew } from "./whats-new/use-whats-new";
import { WhatsNewDialog } from "./whats-new/whats-new-dialog";

const TOOLTIP_MS = 6_000;

/** The whole game screen: full-screen scene with the HUD on top, and at most one overlay over both. */
export function GameScreen({ initialSnapshot }: { initialSnapshot: GameSnapshot }) {
  const { snapshot: saved, guests, settleGuest, nowMs, pending, run, toasts, pushToast, dismissToast } = useGame(initialSnapshot);
  const sceneRef = useRef<SceneHandle | null>(null);
  const cooking = useKitchenQueue(run, saved, nowMs, sceneRef);
  const { snapshot } = cooking;
  const queue = useLayoutQueue(run, snapshot);
  const { cafe } = queue;
  const modeApi = useScreenMode(cafe);
  const { mode } = modeApi;
  const sound = { music: useBackgroundMusic(), effects: useSoundEffects() };
  const rewards = useRewards(run, snapshot, pending);
  const seenGoals = useSeenGoals(snapshot);
  const dailyCard = useDailyCard(snapshot);
  const { levelUp, known: levelUpKnown, dismiss: dismissLevelUp } = useLevelUp(snapshot.player.id, snapshot.progress.level);
  const whatsNew = useWhatsNew(snapshot.player.id, snapshot.progress.level);
  const refund = useRefundNotice(run, snapshot.wallet);
  const router = useRouter();

  const [overlay, setOverlay] = useState<Overlay>(null);
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const closeOverlay = useCallback(() => setOverlay(null), []);

  const onSceneReady = useCallback((scene: SceneHandle | null) => {
    sceneRef.current = scene;
  }, []);
  const notify = useCallback((text: string) => pushToast(text, "info"), [pushToast]);
  const { people, walkTo, say } = useOwnStroll({ playerId: snapshot.player.id, cafe: snapshot.cafe, isPlaying: mode.kind === "play", notify });
  const speech = useSpeechBar(mode.kind === "play");
  const tutorial = tutorialStage(snapshot, customersSeen(snapshot, guests));
  const wrapped = wrappedGifts(snapshot.gifts.received);
  const mail = { letters: unreadLetters(snapshot.letters).length, gifts: wrapped.length };
  const newMail = mail.letters + mail.gifts;
  const celebrate = useCallback((text: string) => pushToast(text, "celebrate"), [pushToast]);
  useLetterNews(snapshot, tutorial === "free", celebrate);

  const visit = (neighborId: string) => {
    const neighbor = snapshot.neighbors.find((n) => n.id === neighborId);
    if (!neighbor) return;
    pushToast(`Indo até ${neighbor.displayName}...`, "info");
    router.push(visitHref(neighbor.username));
  };

  const kitchen = useKitchenActions(run, sceneRef);
  const layout = useLayoutActions({ run, queue, wallet: snapshot.wallet, waiters: snapshot.dining.waiters.length, playerLevel: snapshot.progress.level, modeApi, notify: pushToast });
  const fittingRoom = useTryOn({ modeApi, kitchen, layout, closePanel: closeOverlay, notify: pushToast });
  const { tryOn } = fittingRoom;
  // The panel it came from stays open behind it: Esc goes back there.
  useOverlayDismiss(tryOn ?? overlay, tryOn ? fittingRoom.back : closeOverlay, TOOLTIP_MS);
  const sceneSnapshot = useMemo(
    () => ({
      ...snapshot,
      cafe: tryOn ? withTryOn(cafe, tryOn, snapshot.serverNow) : cafe,
      guests,
      people,
      city: cityNeighbors(snapshot.neighbors),
      hasMail: newMail > 0,
      expansion: tryOn ? null : expansionOffer(snapshot),
    }),
    [snapshot, cafe, tryOn, guests, people, newMail],
  );
  const inHand = useSupplyInHand({ snapshot, nowMs, pending, modeApi, kitchen });
  const offers = inHand?.targets;
  // A beginner has no neighbors yet: nobody to write to, or to speak to.
  const isSociable = mode.kind === "play" && tutorial === "free";
  // As text, so that the clock ticking does not make a new view every second.
  const sweepableIds = mode.kind === "play" ? snapshot.kitchen.stoves.flatMap((stove) => (canEmpty(stove, nowMs) ? [stove.id] : [])).join() : "";
  const sceneView = useMemo(
    () => ({ ...modeApi.sceneView, offers, sweepable: new Set(sweepableIds.split(",")), mailboxIsButton: isSociable, meIsButton: isSociable }),
    [modeApi.sceneView, offers, sweepableIds, isSociable],
  );
  const wasOpenAtPress = useOpenAtPress(overlay !== null);
  const handlers = useSceneHandlers({
    snapshot,
    nowMs,
    modeApi,
    kitchenQueue: cooking,
    layout,
    inHand,
    scene: sceneRef,
    walkTo,
    setOverlay,
    speak: speech.open,
    visit,
    onItemHover: setHoveredId,
    wasOpenAtPress,
  });
  const askToSell = useCallback((itemId: string) => setOverlay({ kind: "sell", itemId }), []);
  const nothingOpen = overlay === null || isMoot(overlay, cafe);
  useEditKeys({ enabled: nothingOpen, modeApi, layout, askToSell });

  // What opens by itself waits for the player to finish what is open.
  const idle = mode.kind === "play" && nothingOpen;
  const celebrating = idle ? levelUp : null;
  const refunding = idle && levelUpKnown && !levelUp && refund.amount > 0;
  const telling = idle && !levelUp && !refunding && whatsNew.releases.length > 0;
  const stamping = idle && levelUpKnown && !levelUp && !refunding && !telling && dailyCard.open;
  /** Nothing over the scene, not even what opens by itself. */
  const isClear = idle && !celebrating && !refunding && !telling && !stamping;
  // A notice stays for a while: what the player began to write since then is not thrown away for it.
  const openGift = useCallback((giftId: string) => setOverlay((open) => (isDraft(open) ? open : { kind: "gift", giftId })), []);
  const tellGift = useCallback((text: string, giftId: string) => pushToast(text, "celebrate", () => openGift(giftId)), [pushToast, openGift]);
  useGiftNews(snapshot, tutorial === "free" && isClear, tellGift);
  const guide = currentGuide(snapshot, nowMs, tutorial);
  const events = tutorial === "free" ? eventGroup(snapshot.progress.level, nowMs) : undefined;
  // While a panel is open or the layout is being edited, nothing points at the scene.
  const pointedAt = guide?.pointing && isClear ? guide.step.target : null;
  const balloonAt = guideItemId(pointedAt);
  // What changes by itself shows with the mouse on it. The tooltip takes the place of the balloon, except on the very item it points at.
  const hoversStove = snapshot.kitchen.stoves.some(({ id }) => id === hoveredId);
  const hoversCounter = snapshot.kitchen.counters.some(({ id }) => id === hoveredId);
  const hoveredPiece = snapshot.cafe.items.find(({ id }) => id === hoveredId);
  const me = people.find(({ isMe }) => isMe);
  // In their chair, or on the way to it, the player wants to see themselves there.
  const isMySeat = hoveredPiece?.kind === "chair" && me !== undefined && isAt(hoveredPiece, destinationOf(me));
  const tipAt = idle && hoveredPiece && !isMySeat && hoveredId !== balloonAt ? hoveredId : null;

  const openPanel = overlay?.kind === "panel" ? overlay.panel : null;
  const openScratchCard = () => {
    closeOverlay();
    dailyCard.show();
  };
  const togglePanel = (panel: PanelKind) => {
    // The blinking shop button opens where the mission points.
    const shopSection = pointedAt?.kind === "shop" ? pointedAt.section : undefined;
    setOverlay(openPanel === panel ? null : { kind: "panel", panel, shopSection });
  };

  return (
    <div
      className={cx(
        "relative h-dvh w-full overflow-hidden select-none",
        pending && mode.kind !== "edit" && mode.kind !== "place" && "cursor-progress",
      )}
    >
      <SceneCanvas
        snapshot={sceneSnapshot}
        nowMs={nowMs}
        view={sceneView}
        onReady={onSceneReady}
        onGuestSettled={settleGuest}
        onGuestPaid={playCash}
        {...handlers}
      />
      {guide && balloonAt && !tipAt && <GuideBalloon scene={sceneRef} itemId={balloonAt} text={guide.step.text} />}
      {tipAt && hoversStove && <StoveHoverTip snapshot={snapshot} itemId={tipAt} nowMs={nowMs} scene={sceneRef} />}
      {tipAt && hoversCounter && <CounterHoverTip snapshot={snapshot} itemId={tipAt} scene={sceneRef} />}
      {tipAt && !hoversStove && !hoversCounter && (
        <PieceHoverTip snapshot={snapshot} itemId={tipAt} hasMenu={canEditPiece(tutorial, hoveredPiece?.kind)} scene={sceneRef} />
      )}
      {idle && hoveredId === MAILBOX_ID && <ClickHoverTip scene={sceneRef} itemId={MAILBOX_ID} text={newMail > 0 ? `Abrir: ${mailText(mail)}` : "Abrir a caixa de correio"} />}
      {idle && hoveredId === ME_ID && !speech.isOpen && <ClickHoverTip scene={sceneRef} itemId={ME_ID} text="Falar" />}
      <div inert={tryOn !== null} className="pointer-events-none absolute inset-x-0 top-0 z-20">
        <TopBar
          snapshot={snapshot}
          nowMs={nowMs}
          pending={pending}
          sound={sound}
          onProfile={() => setOverlay({ kind: "profile" })}
          onLevels={() => setOverlay({ kind: "levels" })}
        />
        {guide && mode.kind === "play" && (
          <div className="flex px-2 sm:px-3">
            <MissionCard
              guide={guide}
              pending={pending}
              onClaim={rewards.claimAll}
              onShow={(target) => setOverlay(guideOverlay(target, snapshot, nowMs))}
            />
          </div>
        )}
      </div>
      <ToastStack toasts={toasts} onDismiss={dismissToast} />

      {inHand && (
        <BottomBar>
          <HandBar inHand={inHand} onDone={modeApi.back} />
        </BottomBar>
      )}
      {tryOn && (
        <BottomBar>
          <TryOnBar tryOn={tryOn} snapshot={snapshot} pending={pending} onTake={fittingRoom.take} onBack={fittingRoom.back} />
        </BottomBar>
      )}
      {mode.kind === "play" ? (
        <BottomBar>
          <HudCorner side="left">{dailyCard.available && <ScratchCardButton waiting={snapshot.loyalty.canStamp} onOpen={openScratchCard} />}</HudCorner>
          <HudCorner side="right">
            {tutorial === "free" && wrapped.length > 0 && <GiftButton wrapped={wrapped} neighbors={snapshot.neighbors} onOpen={openGift} />}
            {events && (
              <EventButton events={events} onOpen={() => setOverlay({ kind: "panel", panel: "shop", shopSection: events.sections[0].key })} />
            )}
          </HudCorner>
          <div className="relative flex max-w-full min-w-0 justify-center">
            {tutorial === "free" && <SpeechBar bar={speech} onSay={say} shortcut={isClear} />}
            <Toolbar
              openPanel={openPanel}
              missionsBadge={rewards.waiting.today + rewards.waiting.more}
              missionsNews={seenGoals.news.today || seenGoals.news.more}
              newMail={newMail}
              tutorial={tutorial}
              hasPantry={SUPPLIES.some(({ unlockLevel }) => unlockLevel <= snapshot.progress.level)}
              highlight={guidePanel(pointedAt)}
              onToggle={togglePanel}
            />
          </div>
        </BottomBar>
      ) : (
        <EditHud
          cafe={cafe}
          keepsakes={snapshot.gifts.keepsakes}
          waiters={snapshot.dining.waiters.length}
          playerLevel={snapshot.progress.level}
          modeApi={modeApi}
          layout={layout}
          onShop={() => togglePanel("shop")}
          onChest={() => setOverlay({ kind: "panel", panel: "shop", shopSection: "chest" })}
          onSell={askToSell}
        />
      )}

      {/* Hidden while something is tried on, not closed: the panel is found again just as it was left. */}
      <div hidden={tryOn !== null}>
        <OpenOverlay
          overlay={overlay}
          snapshot={snapshot}
          cafe={cafe}
          nowMs={nowMs}
          pending={pending}
          scene={sceneRef}
          guide={guide}
          tutorial={tutorial}
          run={run}
          modeApi={modeApi}
          kitchen={kitchen}
          cooking={cooking}
          layout={layout}
          rewards={rewards}
          seenGoals={seenGoals}
          startTryOn={fittingRoom.start}
          notify={notify}
          setOverlay={setOverlay}
          close={closeOverlay}
        />
      </div>
      {celebrating && (
        <LevelUpDialog
          levelUp={celebrating}
          has={alreadyHasIn(snapshot)}
          onClose={dismissLevelUp}
          onShow={setOverlay}
        />
      )}
      {refunding && <RefundDialog amount={refund.amount} onClose={refund.dismiss} />}
      {telling && <WhatsNewDialog releases={whatsNew.releases} playerLevel={snapshot.progress.level} onClose={whatsNew.dismiss} />}
      {stamping && <LoyaltyDialog {...rewards.loyaltyCard} onClose={dailyCard.close} />}
    </div>
  );
}

const isAt = (piece: { x: number; y: number }, { x, y }: { x: number; y: number }) => piece.x === x && piece.y === y;
