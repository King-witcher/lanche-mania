"use client";

import { useRouter } from "next/navigation";
import { useCallback, useMemo, useRef, useState } from "react";
import { canTalkToNeighbors, messages } from "@/modules/social/client";
import type { VisitSnapshot } from "../../application/visit-snapshot";
import { useBackgroundMusic } from "../audio/use-background-music";
import { useSoundEffects } from "../audio/use-sound-effects";
import { GiftGiver } from "../gifts/gift-giver";
import { ClickHoverTip } from "../hud/click-hover-tip";
import { SpeechBar } from "../hud/speech-bar";
import { ToastStack } from "../hud/toast-stack";
import { useSpeechBar } from "../hud/use-speech-bar";
import { useOpenAtPress } from "../interaction/use-open-at-press";
import { useOverlayDismiss } from "../interaction/use-overlay-dismiss";
import { LETTERS_LOCKED_TEXT } from "../letters/letter-text";
import { LevelUpDialog } from "../level-up/level-up-dialog";
import { useLevelUp } from "../level-up/use-level-up";
import { LetterWriter } from "../letters/letter-writer";
import { NeighborsPanel } from "../panels/neighbors-panel";
import { FollowItem } from "../scene/follow-item";
import { SceneCanvas } from "../scene/scene-canvas";
import { DOOR_ID, MAILBOX_ID, ME_ID, type SceneHandle, type SceneView } from "../scene/types";
import { shareCafe } from "../share/share-cafe";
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
import { VisitHoverTip } from "./visit-hover-tip";
import { VisitItemTip } from "./visit-item-tip";
import type { VisitOverlay } from "./visit-overlay";
import { VisitTopBar } from "./visit-top-bar";

const TOOLTIP_MS = 4_000;

/** Read-only: no editing, no ghost, nothing selected. Module-level so its identity never changes. */
const VISIT_VIEW: SceneView = { mode: "play", ghost: null, selectedItemId: null, hiddenItemId: null, seatMarks: [], doorIsButton: true, mailboxIsButton: true, meIsButton: true };

/** A resident takes no letters. */
const RESIDENT_VIEW: SceneView = { ...VISIT_VIEW, mailboxIsButton: false };

/** A neighbor's café (GDD §12): the same scene, where the visitor walks around, eats at a table, cleans up and helps at stoves. */
export function VisitScreen({ initialSnapshot }: { initialSnapshot: VisitSnapshot }) {
  const { snapshot, scene, nowMs, pending, run, toasts, pushToast, dismissToast } = useVisit(initialSnapshot);
  const sound = { music: useBackgroundMusic(), effects: useSoundEffects() };
  const [overlay, setOverlay] = useState<VisitOverlay>(null);
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const sceneRef = useRef<SceneHandle | null>(null);

  const closeOverlay = useCallback(() => setOverlay(null), []);
  const notify = useCallback((text: string) => pushToast(text, "info"), [pushToast]);
  const actions = useVisitActions(run, snapshot.host, snapshot.visitor.level, sceneRef);
  const { people, walkTo, say, onOrdered } = useVisitStroll({ snapshot, notify });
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
  const table = useTable({ snapshot, people, walkTo, actions, meal, scene: sceneRef, onOrdered });
  const onItemHover = (itemId: string | null) => {
    setHoveredId(itemId);
    // What a click left open must not sit next to the tooltip of another piece.
    if (itemId) setOverlay((open) => (open?.kind === "item-tip" && open.itemId !== itemId ? null : open));
  };
  const speech = useSpeechBar();
  const wasOpenAtPress = useOpenAtPress(overlay !== null);
  const handlers = useVisitHandlers({ snapshot, nowMs, actions, walkTo, table, meal, setOverlay, speak: speech.open, onItemHover, notify, goTo, goHome, wasOpenAtPress });
  const onSceneReady = useCallback((handle: SceneHandle | null) => {
    sceneRef.current = handle;
  }, []);
  useOverlayDismiss(overlay, closeOverlay, TOOLTIP_MS);
  const { levelUp, dismiss: dismissLevelUp } = useLevelUp(snapshot.visitor.player.id, snapshot.visitor.level);

  const writingTo = overlay?.kind === "write-letter" ? snapshot.neighbors.find(({ id }) => id === overlay.toId) : undefined;

  const giftFor = overlay?.kind === "give-gift" ? { to: snapshot.neighbors.find(({ id }) => id === overlay.toId), note: overlay.note } : undefined;

  const canTalk = canTalkToNeighbors(snapshot.visitor.level);
  const mailboxTip = canTalk ? `Escrever para ${snapshot.host.displayName} ou dar um presente` : LETTERS_LOCKED_TEXT;

  // Without helps left, the stoves show their plain status: a call would only lead to a refusal.
  const canHelp = snapshot.allowance.helpsLeft > 0;
  const quietView = snapshot.host.isResident ? RESIDENT_VIEW : VISIT_VIEW;
  const view: SceneView = canHelp ? { ...VISIT_VIEW, stoveCalls: stoveCallsAt(snapshot.kitchen.stoves, nowMs) } : quietView;

  return (
    <div className={cx("relative h-dvh w-full overflow-hidden select-none", pending && "cursor-progress")}>
      <SceneCanvas snapshot={sceneSnapshot} nowMs={nowMs} view={view} onReady={onSceneReady} {...handlers} />
      <VisitTopBar snapshot={snapshot} nowMs={nowMs} pending={pending} sound={sound} onRate={() => void actions.rate()} />
      <ToastStack toasts={toasts} onDismiss={dismissToast} />

      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 flex justify-center p-2 sm:p-3">
        <div className="relative flex justify-center">
          <SpeechBar bar={speech} onSay={say} shortcut={canTalk && overlay === null && !levelUp} />
          <VisitBottomBar
            neighborsOpen={overlay?.kind === "neighbors"}
            onHome={goHome}
            onShare={() => void shareCafe(snapshot.host).then((text) => text && notify(text))}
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
      {writingTo && (
        <LetterWriter
          to={writingTo}
          nowMs={nowMs}
          pending={pending}
          onSend={actions.sendLetter}
          onGift={(note) => setOverlay({ kind: "give-gift", toId: writingTo.id, note })}
          notify={notify}
          onClose={closeOverlay}
        />
      )}
      {giftFor?.to && (
        <GiftGiver
          to={giftFor.to}
          initialNote={giftFor.note}
          sent={snapshot.visitor.sentGifts}
          playerLevel={snapshot.visitor.level}
          wallet={snapshot.visitor.wallet}
          nowMs={nowMs}
          pending={pending}
          onSend={actions.sendGift}
          notify={notify}
          onClose={closeOverlay}
        />
      )}
      {hoveredId === DOOR_ID && !overlay && <ClickHoverTip scene={sceneRef} itemId={DOOR_ID} text="Voltar para casa" />}
      {hoveredId === MAILBOX_ID && !overlay && <ClickHoverTip scene={sceneRef} itemId={MAILBOX_ID} text={mailboxTip} />}
      {hoveredId === ME_ID && !overlay && !speech.isOpen && <ClickHoverTip scene={sceneRef} itemId={ME_ID} text={canTalk ? "Falar" : messages["social.speech_locked"]} />}
      {overlay?.kind === "menu" && (
        <MenuDialog
          snapshot={snapshot}
          nowMs={nowMs}
          pending={pending}
          onOrder={(counterId) => {
            closeOverlay();
            void table.order(counterId);
          }}
          onClose={closeOverlay}
        />
      )}
      {hoveredId && !overlay && !meal.isEating && <VisitHoverTip snapshot={snapshot} itemId={hoveredId} seat={table.seat} nowMs={nowMs} scene={sceneRef} />}
      {overlay?.kind === "item-tip" && (
        <FollowItem key={overlay.itemId} scene={sceneRef} itemId={overlay.itemId}>
          <VisitItemTip snapshot={snapshot} itemId={overlay.itemId} nowMs={nowMs} />
        </FollowItem>
      )}
    </div>
  );
}
