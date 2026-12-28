"use client";

import { useRouter } from "next/navigation";
import { useCallback, useRef, useState } from "react";
import type { GameSnapshot } from "../application/contracts/snapshot";
import { useBackgroundMusic } from "./audio/use-background-music";
import { playCash, useSoundEffects } from "./audio/use-sound-effects";
import { ClockProvider, useClock } from "./clock/use-clock";
import { BottomBar } from "./edit/bottom-bar";
import { EditHud } from "./edit/edit-hud";
import { guideItemId, guideOverlay, guidePanel } from "./guide/guide-target";
import { MissionCard } from "./guide/mission-card";
import { canDecorate, tutorialStage } from "./guide/tutorial";
import { useGuide } from "./guide/use-guide";
import { HandBar } from "./hud/hand-bar";
import { PlayHud } from "./hud/play-hud";
import { SceneHints } from "./hud/scene-hints";
import { ToastStack } from "./hud/toast-stack";
import { TopBar } from "./hud/top-bar";
import { useSpeechBar } from "./hud/use-speech-bar";
import { coversRoom, isMoot, type Overlay, type PanelKind } from "./interaction/overlay";
import { useEditKeys } from "./interaction/use-edit-keys";
import { useKitchenActions } from "./interaction/use-kitchen-actions";
import { useKitchenQueue } from "./interaction/use-kitchen-queue";
import { useLayoutActions } from "./interaction/use-layout-actions";
import { useLayoutQueue } from "./interaction/use-layout-queue";
import { useOpenAtPress } from "./interaction/use-open-at-press";
import { useOverlayDismiss } from "./interaction/use-overlay-dismiss";
import { useSceneHandlers } from "./interaction/use-scene-handlers";
import { useSceneModel } from "./interaction/use-scene-model";
import { useScreenMode } from "./interaction/use-screen-mode";
import { useSupplyInHand } from "./interaction/use-supply-in-hand";
import { useMail } from "./letters/use-mail";
import { TickingScene } from "./ticking-scene";
import { OpenOverlay } from "./overlays/open-overlay";
import { useOwnStroll } from "./presence/use-own-stroll";
import type { SceneHandle } from "./scene/types";
import { shareCafe } from "./share/share-cafe";
import { SelfOpenedDialog } from "./self-opening/self-opened-dialog";
import { useSelfOpening } from "./self-opening/use-self-opening";
import { customersSeen } from "./state/hall-guests";
import { createStore } from "./kit/store";
import { useGame } from "./state/use-game";
import { useRewards } from "./state/use-rewards";
import { useSeenGoals } from "./state/use-seen-goals";
import { cx } from "./theme";
import { TryOnBar } from "./try-on/try-on-bar";
import { useTryOn } from "./try-on/use-try-on";
import { visitHref } from "./visit-href";

const TOOLTIP_MS = 6_000;

type GameScreenProps = { initialSnapshot: GameSnapshot };

export function GameScreen(props: GameScreenProps) {
  return (
    <ClockProvider serverNow={props.initialSnapshot.serverNow}>
      <Game {...props} />
    </ClockProvider>
  );
}

/**
 * The whole game screen: full-screen scene with the HUD on top, and at most one overlay over both.
 * It draws again when the game changes, never because time went by (`useNow` and `useNowValue`, in the leaves).
 */
function Game({ initialSnapshot }: GameScreenProps) {
  const { snapshot: saved, latest, guests, settleGuest, pending, run, toasts, pushToast, dismissToast } = useGame(initialSnapshot);
  const sceneRef = useRef<SceneHandle | null>(null);
  const [hovered] = useState(() => createStore<string | null>(null));
  const [overlay, setOverlay] = useState<Overlay>(null);
  const closeOverlay = useCallback(() => setOverlay(null), []);
  const notify = useCallback((text: string) => pushToast(text, "info"), [pushToast]);
  const clock = useClock();
  const router = useRouter();
  const sound = { music: useBackgroundMusic(), effects: useSoundEffects() };

  // What the player does, some of it shown before the server answers.
  const cooking = useKitchenQueue({ run, snapshot: saved, latest }, sceneRef);
  const { snapshot } = cooking;
  const queue = useLayoutQueue(run, snapshot);
  const { cafe } = queue;
  const modeApi = useScreenMode(cafe);
  const { mode } = modeApi;
  const kitchen = useKitchenActions(run, sceneRef);
  const waiters = snapshot.dining.waiters.length;
  const playerLevel = snapshot.progress.level;
  const layout = useLayoutActions({ run, queue, wallet: snapshot.wallet, waiters, playerLevel, modeApi, notify: pushToast });
  const inHand = useSupplyInHand({ snapshot, latest, modeApi, kitchen, dishesServed: cooking.settled });
  const rewards = useRewards(run, snapshot, pending);
  const seenGoals = useSeenGoals(snapshot);
  const fittingRoom = useTryOn({ modeApi, kitchen, layout, closePanel: closeOverlay, notify: pushToast });
  const { tryOn } = fittingRoom;

  const tutorial = tutorialStage(snapshot, customersSeen(snapshot, guests));
  const guide = useGuide(snapshot, tutorial);

  // What is open, by the player's hand or by itself.
  // The panel it came from stays open behind it: Esc goes back there.
  useOverlayDismiss(tryOn ?? overlay, tryOn ? fittingRoom.back : closeOverlay, TOOLTIP_MS);
  const isPlaying = mode.kind === "play";
  const speech = useSpeechBar(isPlaying);
  const wasOpenAtPress = useOpenAtPress(overlay !== null || speech.isOpen);
  const nothingOpen = overlay === null || isMoot(overlay, cafe);
  const isIdle = isPlaying && nothingOpen;
  const opening = useSelfOpening({ run, snapshot, isIdle, isGuided: tutorial !== "free" || Boolean(guide?.pointing && guide.step.target) });
  /** Nothing over the scene, not even what opens by itself. */
  const isClear = isIdle && !opening.open;
  const askToSell = useCallback((itemId: string) => setOverlay({ kind: "sell", itemId }), []);
  useEditKeys({ enabled: nothingOpen, modeApi, layout, askToSell });

  // While a panel is open or the layout is being edited, nothing points at the scene.
  const pointedAt = guide?.pointing && isClear ? guide.step.target : null;
  const balloonAt = guideItemId(pointedAt);

  // Other people. A beginner has no neighbors yet: nobody to write to, or to speak to.
  const isFree = tutorial === "free";
  const mail = useMail({ snapshot, enabled: isFree, isClear, pushToast, setOverlay });
  const { people, walkTo, say, markRead } = useOwnStroll({ playerId: snapshot.player.id, cafe: snapshot.cafe, isPlaying, notify });
  const visit = (neighborId: string) => {
    const neighbor = snapshot.neighbors.find((n) => n.id === neighborId);
    if (!neighbor) return;
    notify(`Indo até ${neighbor.displayName}...`);
    router.push(visitHref(neighbor.username));
  };

  const { sceneSnapshot, sceneView } = useSceneModel({
    snapshot,
    cafe,
    tryOn,
    guests,
    people,
    hasMail: mail.count > 0,
    modeApi,
    offers: inHand?.targets,
    isSociable: isPlaying && isFree,
    isCovered: Boolean(opening.open) || (tryOn === null && !nothingOpen && coversRoom(overlay)),
  });
  const handlers = useSceneHandlers({
    snapshot,
    modeApi,
    kitchenQueue: cooking,
    layout,
    inHand,
    scene: sceneRef,
    walkTo,
    setOverlay,
    speak: speech.open,
    visit,
    onItemHover: hovered.set,
    wasOpenAtPress,
  });
  const onSceneReady = useCallback((scene: SceneHandle | null) => {
    sceneRef.current = scene;
  }, []);

  const openPanel = overlay?.kind === "panel" ? overlay.panel : null;
  const togglePanel = (panel: PanelKind) => {
    // While the mission card says what to buy, the shop opens there.
    const target = guide?.step.target;
    const shopSection = target?.kind === "shop" ? target.section : undefined;
    setOverlay(openPanel === panel ? null : { kind: "panel", panel, shopSection });
  };
  const startEdit = (itemId: string | null) => {
    closeOverlay();
    layout.clearHistory();
    modeApi.select(itemId);
  };
  const openScratchCard = () => {
    closeOverlay();
    opening.dailyCard.show();
  };
  const onScratchCard = opening.dailyCard.available ? openScratchCard : undefined;

  return (
    <div
      className={cx(
        "relative h-dvh w-full overflow-hidden select-none",
        pending && mode.kind !== "edit" && mode.kind !== "place" && "cursor-progress",
      )}
    >
      <TickingScene
        snapshot={sceneSnapshot}
        view={sceneView}
        onReady={onSceneReady}
        onGuestSettled={settleGuest}
        onGuestPaid={playCash}
        onWordsRead={markRead}
        {...handlers}
      />
      <SceneHints
        scene={sceneRef}
        snapshot={snapshot}
        hovered={hovered}
        people={people}
        isIdle={isIdle}
        balloon={guide && balloonAt ? { itemId: balloonAt, text: guide.step.text } : null}
        mail={mail}
        isSpeaking={speech.isOpen}
      />
      {/* Over the toolbar: on a phone lying down, the cards of the top bar reach it. */}
      <div inert={tryOn !== null} className="pointer-events-none absolute inset-x-0 top-0 z-30">
        <TopBar
          snapshot={snapshot}
          hasClock={isFree}
          pending={pending}
          sound={sound}
          onEditProfile={() => setOverlay({ kind: "profile" })}
          onShare={() => void shareCafe(snapshot.player).then((text) => text && notify(text))}
          onNews={() => setOverlay({ kind: "whats-new" })}
          onLevels={() => setOverlay({ kind: "levels" })}
        />
        {guide && isPlaying && (
          <div className="flex px-2 sm:px-3">
            <MissionCard
              guide={guide}
              snapshot={snapshot}
              tutorial={tutorial}
              pending={pending}
              onClaim={rewards.claimAll}
              onShow={(target) => setOverlay(guideOverlay(target, snapshot, clock.now()))}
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
      {isPlaying && (
        <PlayHud
          snapshot={snapshot}
          tutorial={tutorial}
          mail={mail}
          rewards={rewards}
          seenGoals={seenGoals}
          speech={speech}
          onSay={say}
          isClear={isClear}
          openPanel={openPanel}
          highlight={guidePanel(pointedAt)}
          onTogglePanel={togglePanel}
          onDecorate={canDecorate(tutorial, cafe.stored.length > 0) ? () => startEdit(null) : undefined}
          onScratchCard={onScratchCard}
          setOverlay={setOverlay}
        />
      )}
      <EditHud
        cafe={cafe}
        keepsakes={snapshot.gifts.keepsakes}
        waiters={waiters}
        playerLevel={playerLevel}
        modeApi={modeApi}
        layout={layout}
        onShop={() => togglePanel("shop")}
        onChest={() => setOverlay({ kind: "chest" })}
        onSell={askToSell}
      />

      {/* Hidden while something is tried on, not closed: the panel is found again just as it was left. */}
      <div hidden={tryOn !== null}>
        <OpenOverlay
          overlay={overlay}
          snapshot={snapshot}
          cafe={cafe}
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
          onScratchCard={onScratchCard}
          startEdit={startEdit}
          startTryOn={fittingRoom.start}
          notify={notify}
          setOverlay={setOverlay}
          close={closeOverlay}
        />
      </div>
      <SelfOpenedDialog opening={opening} snapshot={snapshot} loyaltyCard={rewards.loyaltyCard} onShow={setOverlay} />
    </div>
  );
}
