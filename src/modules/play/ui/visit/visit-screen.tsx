"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { VisitSnapshot } from "../../application/visit-snapshot";
import { useBackgroundMusic } from "../audio/use-background-music";
import { ToastStack } from "../hud/toast-stack";
import { useOverlayDismiss } from "../interaction/use-overlay-dismiss";
import { LevelUpDialog } from "../level-up/level-up-dialog";
import { useLevelUp } from "../level-up/use-level-up";
import { NeighborsPanel } from "../panels/neighbors-panel";
import { FollowItem } from "../scene/follow-item";
import { SceneCanvas } from "../scene/scene-canvas";
import type { SceneHandle, SceneView } from "../scene/types";
import { cx } from "../theme";
import { visitHref } from "../visit-href";
import { OrderDialog } from "./order-dialog";
import { stoveCallsAt } from "./stove-help";
import { useStroll } from "./use-stroll";
import { useVisit } from "./use-visit";
import { useVisitActions } from "./use-visit-actions";
import { useVisitHandlers } from "./use-visit-handlers";
import { VisitBottomBar } from "./visit-bottom-bar";
import { VisitItemTip } from "./visit-item-tip";
import type { VisitOverlay } from "./visit-overlay";
import { VisitTopBar } from "./visit-top-bar";

const TOOLTIP_MS = 4_000;

/** Read-only: no editing, no ghost, nothing selected. Module-level so its identity never changes. */
const VISIT_VIEW: SceneView = { mode: "play", ghost: null, selectedItemId: null, hiddenItemId: null, seatMarks: [] };

/** A neighbor's café (GDD §12): the same scene, where the visitor walks around, eats at counters and helps at stoves. */
export function VisitScreen({ initialSnapshot }: { initialSnapshot: VisitSnapshot }) {
  const { snapshot, scene, nowMs, pending, run, refresh, toasts, pushToast, dismissToast } = useVisit(initialSnapshot);
  const music = useBackgroundMusic();
  const [overlay, setOverlay] = useState<VisitOverlay>(null);
  const sceneRef = useRef<SceneHandle | null>(null);

  const closeOverlay = useCallback(() => setOverlay(null), []);
  const notify = useCallback((text: string) => pushToast(text, "info"), [pushToast]);
  const actions = useVisitActions(run, snapshot.host.username, sceneRef);
  const { isOpen } = snapshot.dining.opening;
  const { people, walkTo } = useStroll({
    hostId: snapshot.host.id,
    visitorId: snapshot.visitor.player.id,
    isOpen,
    notify,
    onOpeningChange: refresh,
  });
  const sceneSnapshot = useMemo(() => ({ ...scene, people }), [scene, people]);
  const router = useRouter();
  const goTo = (neighborId: string) => {
    const isHome = neighborId === snapshot.visitor.player.id;
    const neighbor = snapshot.neighbors.find((n) => n.id === neighborId);
    if (!isHome && !neighbor) return;
    notify(neighbor ? `Indo até ${neighbor.displayName}...` : "Voltando para casa...");
    router.push(neighbor ? visitHref(neighbor.username) : "/play");
  };
  const handlers = useVisitHandlers({ snapshot, nowMs, actions, walkTo, setOverlay, notify, goTo });
  const onSceneReady = useCallback((handle: SceneHandle | null) => {
    sceneRef.current = handle;
  }, []);
  useOverlayDismiss(overlay, closeOverlay, TOOLTIP_MS);
  const { levelUp, dismiss: dismissLevelUp } = useLevelUp(snapshot.visitor.player.id, snapshot.visitor.level);

  const { helpsLeft } = snapshot.allowance;
  const stoveCalls = stoveCallsAt(snapshot.kitchen.stoves, nowMs);
  // Without helps left, or at the door of a closed café, the stoves show their plain status: a call would only lead to a refusal.
  const view: SceneView = helpsLeft > 0 && isOpen ? { ...VISIT_VIEW, stoveCalls } : VISIT_VIEW;

  const orderCounter =
    overlay?.kind === "order" ? snapshot.kitchen.counters.find((c) => c.id === overlay.counterId) : undefined;
  const [walkingToOrder, setWalkingToOrder] = useState(false);
  const isOrdering = useRef(false);
  useEffect(() => {
    isOrdering.current = overlay?.kind === "order";
  }, [overlay]);
  const order = async (counterId: string, servings: number) => {
    // Usually there already; not after a while in another tab, or if the owner moved the counter.
    setWalkingToOrder(true);
    const arrived = await walkTo({ to: "item", itemId: counterId }).finally(() => setWalkingToOrder(false));
    // Closing the dialog on the way is giving up.
    if (arrived && isOrdering.current && (await actions.order(counterId, servings))) closeOverlay();
  };

  return (
    <div className={cx("relative h-dvh w-full overflow-hidden select-none", pending && "cursor-progress")}>
      <SceneCanvas snapshot={sceneSnapshot} nowMs={nowMs} view={view} onReady={onSceneReady} {...handlers} />
      <VisitTopBar snapshot={snapshot} nowMs={nowMs} pending={pending} music={music} />
      <ToastStack toasts={toasts} onDismiss={dismissToast} />

      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 flex justify-center p-2 sm:p-3">
        <VisitBottomBar
          isOpen={isOpen}
          helpsLeft={helpsLeft}
          canHelp={Object.keys(stoveCalls).length > 0}
          neighborsOpen={overlay?.kind === "neighbors"}
          onToggleNeighbors={() => setOverlay(overlay?.kind === "neighbors" ? null : { kind: "neighbors" })}
        />
      </div>

      {levelUp && overlay === null && <LevelUpDialog levelUp={levelUp} onClose={dismissLevelUp} />}
      {overlay?.kind === "neighbors" && (
        <NeighborsPanel
          neighbors={snapshot.neighbors}
          currentUsername={snapshot.host.username}
          pending={pending}
          onFavorite={(id, favorite) => void actions.setFavorite(id, favorite)}
          onClose={closeOverlay}
        />
      )}
      {orderCounter && (
        <OrderDialog
          counter={orderCounter}
          hostName={snapshot.host.displayName}
          allowance={snapshot.allowance}
          coins={snapshot.visitor.wallet.coins}
          isOpen={isOpen}
          nowMs={nowMs}
          pending={pending || walkingToOrder}
          onOrder={(servings) => void order(orderCounter.id, servings)}
          onClose={closeOverlay}
        />
      )}
      {overlay?.kind === "item-tip" && (
        <FollowItem key={overlay.itemId} scene={sceneRef} itemId={overlay.itemId}>
          <VisitItemTip snapshot={snapshot} itemId={overlay.itemId} nowMs={nowMs} />
        </FollowItem>
      )}
    </div>
  );
}
