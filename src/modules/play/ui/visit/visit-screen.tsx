"use client";

import { useRouter } from "next/navigation";
import { useCallback, useMemo, useRef, useState } from "react";
import type { VisitSnapshot } from "../../application/visit-snapshot";
import { useBackgroundMusic } from "../audio/use-background-music";
import { useSoundEffects } from "../audio/use-sound-effects";
import { SpeechBar } from "../hud/speech-bar";
import { ToastStack } from "../hud/toast-stack";
import { useOverlayDismiss } from "../interaction/use-overlay-dismiss";
import { LevelUpDialog } from "../level-up/level-up-dialog";
import { useLevelUp } from "../level-up/use-level-up";
import { LetterWriter } from "../letters/letter-writer";
import { MailboxHoverTip } from "../letters/mailbox-hover-tip";
import { NeighborsPanel } from "../panels/neighbors-panel";
import { FollowItem } from "../scene/follow-item";
import { SceneCanvas } from "../scene/scene-canvas";
import { MAILBOX_ID, type SceneHandle, type SceneView } from "../scene/types";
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
const VISIT_VIEW: SceneView = { mode: "play", ghost: null, selectedItemId: null, hiddenItemId: null, seatMarks: [], mailboxIsButton: true };

/** A neighbor's café (GDD §12): the same scene, where the visitor walks around, eats at a table, cleans up and helps at stoves. */
export function VisitScreen({ initialSnapshot }: { initialSnapshot: VisitSnapshot }) {
  const { snapshot, scene, nowMs, pending, run, refresh, toasts, pushToast, dismissToast } = useVisit(initialSnapshot);
  const sound = { music: useBackgroundMusic(), effects: useSoundEffects() };
  const [overlay, setOverlay] = useState<VisitOverlay>(null);
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const sceneRef = useRef<SceneHandle | null>(null);

  const closeOverlay = useCallback(() => setOverlay(null), []);
  const notify = useCallback((text: string) => pushToast(text, "info"), [pushToast]);
  const actions = useVisitActions(run, snapshot.host.username, snapshot.visitor.level, sceneRef);
  const { isOpen } = snapshot.dining.opening;
  const { people, walkTo, say } = useVisitStroll({
    hostId: snapshot.host.id,
    visitorId: snapshot.visitor.player.id,
    isOpen,
    notify,
    onOpeningChange: refresh,
  });
  const sceneSnapshot = useMemo(() => ({ ...scene, people }), [scene, people]);
  const router = useRouter();
  const meal = useMeal({ visitorId: snapshot.visitor.player.id, isOpen, scene: sceneRef, notify });
  const goTo = (neighborId: string) => {
    if (meal.holds()) return;
    const isHome = neighborId === snapshot.visitor.player.id;
    const neighbor = snapshot.neighbors.find((n) => n.id === neighborId);
    if (!isHome && !neighbor) return;
    notify(neighbor ? `Indo até ${neighbor.displayName}...` : "Voltando para casa...");
    router.push(neighbor ? visitHref(neighbor.username) : "/play");
  };
  const table = useTable({ snapshot, people, walkTo, actions, meal, scene: sceneRef });
  const onItemHover = (itemId: string | null) => {
    setHoveredId(itemId);
    // What a click left open must not sit next to the tooltip of another piece.
    if (itemId) setOverlay((open) => (open?.kind === "item-tip" && open.itemId !== itemId ? null : open));
  };
  const handlers = useVisitHandlers({ snapshot, nowMs, actions, walkTo, table, meal, setOverlay, onItemHover, notify, goTo });
  const onSceneReady = useCallback((handle: SceneHandle | null) => {
    sceneRef.current = handle;
  }, []);
  useOverlayDismiss(overlay, closeOverlay, TOOLTIP_MS);
  const { levelUp, dismiss: dismissLevelUp } = useLevelUp(snapshot.visitor.player.id, snapshot.visitor.level);

  const writingTo = overlay?.kind === "write-letter" ? snapshot.neighbors.find(({ id }) => id === overlay.toId) : undefined;

  // Without helps left, or at the door of a closed café, the stoves show their plain status: a call would only lead to a refusal.
  const canHelp = snapshot.allowance.helpsLeft > 0 && isOpen;
  const view: SceneView = canHelp ? { ...VISIT_VIEW, stoveCalls: stoveCallsAt(snapshot.kitchen.stoves, nowMs) } : VISIT_VIEW;

  return (
    <div className={cx("relative h-dvh w-full overflow-hidden select-none", pending && "cursor-progress")}>
      <SceneCanvas snapshot={sceneSnapshot} nowMs={nowMs} view={view} onReady={onSceneReady} {...handlers} />
      <VisitTopBar snapshot={snapshot} nowMs={nowMs} pending={pending} sound={sound} onRate={() => void actions.rate()} />
      <ToastStack toasts={toasts} onDismiss={dismissToast} />

      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 flex justify-center p-2 sm:p-3">
        <div className="relative flex justify-center">
          <SpeechBar onSay={say} shortcut={overlay === null && !levelUp} />
          <VisitBottomBar
            neighborsOpen={overlay?.kind === "neighbors"}
            onHome={() => goTo(snapshot.visitor.player.id)}
            onToggleNeighbors={() => !meal.holds() && setOverlay(overlay?.kind === "neighbors" ? null : { kind: "neighbors" })}
          />
        </div>
      </div>

      {levelUp && overlay === null && <LevelUpDialog levelUp={levelUp} onClose={dismissLevelUp} />}
      {overlay?.kind === "neighbors" && (
        <NeighborsPanel
          neighbors={snapshot.neighbors}
          currentUsername={snapshot.host.username}
          pending={pending}
          onFavorite={(id, favorite) => void actions.setFavorite(id, favorite)}
          onWrite={(toId) => setOverlay({ kind: "write-letter", toId })}
          onClose={closeOverlay}
        />
      )}
      {writingTo && <LetterWriter to={writingTo} nowMs={nowMs} pending={pending} onSend={actions.sendLetter} notify={notify} onClose={closeOverlay} />}
      {hoveredId === MAILBOX_ID && !overlay && <MailboxHoverTip scene={sceneRef} text={`Escrever para ${snapshot.host.displayName}`} />}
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
      {hoveredId && isOpen && !overlay && !meal.isEating && <VisitHoverTip snapshot={snapshot} itemId={hoveredId} seat={table.seat} nowMs={nowMs} scene={sceneRef} />}
      {overlay?.kind === "item-tip" && (
        <FollowItem key={overlay.itemId} scene={sceneRef} itemId={overlay.itemId}>
          <VisitItemTip snapshot={snapshot} itemId={overlay.itemId} nowMs={nowMs} />
        </FollowItem>
      )}
    </div>
  );
}
