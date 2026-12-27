"use client";

import { useRouter } from "next/navigation";
import { useCallback, useMemo, useRef, useState } from "react";
import { canTalkToNeighbors } from "@/modules/social/client";
import type { VisitSnapshot } from "../../application/contracts/visit-snapshot";
import { useBackgroundMusic } from "../audio/use-background-music";
import { useSoundEffects } from "../audio/use-sound-effects";
import { sameContent } from "../clock/now-reader";
import { ClockProvider, useNowValue } from "../clock/use-clock";
import { SpeechBar } from "../hud/speech-bar";
import { ToastStack } from "../hud/toast-stack";
import { useSpeechBar } from "../hud/use-speech-bar";
import { coversRoom, isDraft } from "../interaction/overlay";
import { useOpenAtPress } from "../interaction/use-open-at-press";
import { useOverlayDismiss } from "../interaction/use-overlay-dismiss";
import { DraftOverlay } from "../letters/draft-overlay";
import { LevelUpDialog } from "../level-up/level-up-dialog";
import { useLevelUp } from "../level-up/use-level-up";
import { TickingScene } from "../ticking-scene";
import { NeighborsPanel } from "../panels/neighbors-panel";
import { FollowItem } from "../scene/follow-item";
import type { SceneHandle, SceneView } from "../scene/types";
import { createStore } from "../kit/store";
import { cx } from "../theme";
import { visitHref } from "../visit-href";
import { MenuDialog } from "./menu-dialog";
import { stoveCallsAt } from "./stove-help";
import { useMeal } from "./use-meal";
import { useTable } from "./use-table";
import { useVisit } from "./use-visit";
import { useVisitActions } from "./use-visit-actions";
import { useVisitHandlers } from "./use-visit-handlers";
import { useVisitStroll } from "./use-visit-stroll";
import { VisitBottomBar } from "./visit-bottom-bar";
import { VisitHints } from "./visit-hints";
import { VisitItemTip } from "./visit-item-tip";
import type { VisitOverlay } from "./visit-overlay";
import { VisitTopBar } from "./visit-top-bar";

const TOOLTIP_MS = 4_000;

/** Read-only: no editing, no ghost, nothing selected. Module-level so its identity never changes. */
const VISIT_VIEW: SceneView = { mode: "play", ghost: null, selectedItemId: null, hiddenItemId: null, seatMarks: [], doorIsButton: true, mailboxIsButton: true, meIsButton: true };

/** A resident takes no letters. */
const RESIDENT_VIEW: SceneView = { ...VISIT_VIEW, mailboxIsButton: false };

type VisitScreenProps = { initialSnapshot: VisitSnapshot };

export function VisitScreen(props: VisitScreenProps) {
  return (
    <ClockProvider serverNow={props.initialSnapshot.serverNow}>
      <Visit {...props} />
    </ClockProvider>
  );
}

/** A neighbor's café (GDD §12): the same scene, where the visitor walks around, eats at a table, cleans up and helps at stoves. */
function Visit({ initialSnapshot }: VisitScreenProps) {
  const { snapshot, latest, scene, pending, run, toasts, pushToast, dismissToast } = useVisit(initialSnapshot);
  const sound = { music: useBackgroundMusic(), effects: useSoundEffects() };
  const [overlay, setOverlay] = useState<VisitOverlay>(null);
  const [hovered] = useState(() => createStore<string | null>(null));
  const sceneRef = useRef<SceneHandle | null>(null);

  const closeOverlay = useCallback(() => setOverlay(null), []);
  const notify = useCallback((text: string) => pushToast(text, "info"), [pushToast]);
  const actions = useVisitActions({ run, snapshot, latest, scene: sceneRef });
  const { people, walkTo, say } = useVisitStroll({ snapshot, notify });
  const sceneSnapshot = useMemo(() => ({ ...scene, people }), [scene, people]);
  const router = useRouter();
  const meal = useMeal({ visitorId: snapshot.visitor.player.id, scene: sceneRef, notify });
  const goTo = (neighborId: string) => {
    if (meal.holds()) return;
    const isHome = neighborId === snapshot.visitor.player.id;
    const neighbor = snapshot.neighbors.find((n) => n.id === neighborId);
    if (!isHome && !neighbor) return;
    notify(neighbor ? `Indo até ${neighbor.displayName}...` : "Voltando para casa...");
    router.push(neighbor ? visitHref(neighbor.username) : "/play");
  };
  const goHome = () => goTo(snapshot.visitor.player.id);
  const table = useTable({ snapshot, people, walkTo, actions, meal, scene: sceneRef });
  const onItemHover = (itemId: string | null) => {
    hovered.set(itemId);
    // What a click left open must not sit next to the tooltip of another piece.
    if (itemId) setOverlay((open) => (open?.kind === "item-tip" && open.itemId !== itemId ? null : open));
  };
  const speech = useSpeechBar();
  const wasOpenAtPress = useOpenAtPress(overlay !== null || speech.isOpen);
  const handlers = useVisitHandlers({ snapshot, actions, walkTo, table, meal, setOverlay, speak: speech.open, onItemHover, notify, goTo, goHome, wasOpenAtPress });
  const onSceneReady = useCallback((handle: SceneHandle | null) => {
    sceneRef.current = handle;
  }, []);
  useOverlayDismiss(overlay, closeOverlay, TOOLTIP_MS);
  const { levelUp, dismiss: dismissLevelUp } = useLevelUp(snapshot.visitor.player.id, snapshot.visitor.level);

  const { host } = snapshot;
  const hostThere = people.find(({ id }) => id === host.id);
  // A resident takes no letters.
  const absentHost =
    host.isResident || (hostThere && !hostThere.isAway)
      ? undefined
      : {
          why: hostThere ? `${host.displayName} está dormindo.` : `${host.displayName} não está aqui.`,
          onWrite: (text: string) => setOverlay({ kind: "write-letter", toId: host.id, text }),
        };
  const canTalk = canTalkToNeighbors(snapshot.visitor.level);
  // Without helps left, the stoves show their plain status: a call would only lead to a refusal.
  const canHelp = snapshot.allowance.helpsLeft > 0;
  const stoveCalls = useNowValue((nowMs) => (canHelp ? stoveCallsAt(snapshot.kitchen.stoves, nowMs) : undefined), sameContent);
  const quietView = snapshot.host.isResident ? RESIDENT_VIEW : VISIT_VIEW;
  const isCovered = coversRoom(overlay) || Boolean(levelUp);
  const view = useMemo((): SceneView => ({ ...(stoveCalls ? { ...VISIT_VIEW, stoveCalls } : quietView), isCovered }), [stoveCalls, quietView, isCovered]);

  return (
    <div className={cx("relative h-dvh w-full overflow-hidden select-none", pending && "cursor-progress")}>
      <TickingScene snapshot={sceneSnapshot} view={view} onReady={onSceneReady} {...handlers} />
      <VisitTopBar snapshot={snapshot} pending={pending} sound={sound} onRate={() => void actions.rate()} />
      <ToastStack toasts={toasts} onDismiss={dismissToast} />

      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 flex justify-center p-2 sm:p-3">
        <div className="relative flex justify-center">
          <SpeechBar bar={speech} onSay={say} shortcut={canTalk && overlay === null && !levelUp} absentHost={absentHost} />
          <VisitBottomBar
            neighborsOpen={overlay?.kind === "neighbors"}
            onHome={goHome}
            onToggleNeighbors={() => !meal.holds() && setOverlay(overlay?.kind === "neighbors" ? null : { kind: "neighbors" })}
          />
        </div>
      </div>

      {levelUp && overlay === null && <LevelUpDialog levelUp={levelUp} onClose={dismissLevelUp} />}
      {overlay?.kind === "neighbors" && (
        <NeighborsPanel
          neighbors={snapshot.neighbors}
          playerLevel={snapshot.visitor.level}
          currentUsername={snapshot.host.username}
          pending={pending}
          onFavorite={(id, favorite) => void actions.setFavorite(id, favorite)}
          onWrite={(toId) => setOverlay({ kind: "write-letter", toId })}
          onGift={(toId) => setOverlay({ kind: "give-gift", toId })}
          onClose={closeOverlay}
        />
      )}
      {isDraft(overlay) && (
        <DraftOverlay
          draft={overlay}
          neighbors={snapshot.neighbors}
          sender={snapshot.visitor}
          pending={pending}
          sendLetter={actions.sendLetter}
          sendGift={actions.sendGift}
          setDraft={setOverlay}
          notify={notify}
          onClose={closeOverlay}
        />
      )}
      {!overlay && (
        <VisitHints
          scene={sceneRef}
          snapshot={snapshot}
          hovered={hovered}
          seat={table.seat}
          canTalk={canTalk}
          isSpeaking={speech.isOpen}
          isEating={meal.isEating}
        />
      )}
      {overlay?.kind === "menu" && (
        <MenuDialog
          snapshot={snapshot}
          pending={pending}
          onOrder={(counterId) => {
            closeOverlay();
            void table.order(counterId);
          }}
          onClose={closeOverlay}
        />
      )}
      {overlay?.kind === "item-tip" && (
        <FollowItem key={overlay.itemId} scene={sceneRef} itemId={overlay.itemId}>
          <VisitItemTip snapshot={snapshot} itemId={overlay.itemId} />
        </FollowItem>
      )}
    </div>
  );
}
