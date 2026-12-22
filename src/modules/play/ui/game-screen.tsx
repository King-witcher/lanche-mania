"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { GameSnapshot } from "../application/snapshot";
import { claimMission, hireWaiter } from "./actions";
import { useBackgroundMusic } from "./audio/use-background-music";
import { EditBar } from "./edit/edit-bar";
import { PlacementBar } from "./edit/placement-bar";
import { SellDialog } from "./edit/sell-dialog";
import { ItemTooltip } from "./hud/item-tooltip";
import { ToastStack } from "./hud/toast-stack";
import { Toolbar } from "./hud/toolbar";
import { TopBar } from "./hud/top-bar";
import type { Overlay, PanelKind } from "./interaction/overlay";
import { useKitchenActions } from "./interaction/use-kitchen-actions";
import { useLayoutActions } from "./interaction/use-layout-actions";
import { useSceneHandlers } from "./interaction/use-scene-handlers";
import { useScreenMode } from "./interaction/use-screen-mode";
import { MissionsSheet } from "./panels/missions-sheet";
import { ShopPanel } from "./panels/shop-panel";
import { StaffPanel } from "./panels/staff-panel";
import { StoveModal } from "./panels/stove-modal";
import { SceneCanvas } from "./scene/scene-canvas";
import type { SceneHandle } from "./scene/types";
import { useGame } from "./state/use-game";
import { cx } from "./theme";

const TOOLTIP_MS = 4_000;

/** The whole game screen: full-screen scene with the HUD and panels on top. */
export function GameScreen({ initialSnapshot }: { initialSnapshot: GameSnapshot }) {
  const { snapshot, nowMs, pending, run, toasts, pushToast, dismissToast } = useGame(initialSnapshot);
  const modeApi = useScreenMode(snapshot.cafe);
  const music = useBackgroundMusic();
  const [overlay, setOverlay] = useState<Overlay>(null);
  const [claimingKey, setClaimingKey] = useState<string | null>(null);
  const sceneRef = useRef<SceneHandle | null>(null);

  const notify = useCallback((text: string) => pushToast(text, "error"), [pushToast]);
  const kitchen = useKitchenActions(run, sceneRef);
  const layout = useLayoutActions(run, snapshot.cafe, modeApi, notify);
  const handlers = useSceneHandlers({
    snapshot,
    nowMs,
    pending,
    modeApi,
    kitchen,
    setOverlay,
    confirmPlacement: () => void layout.confirmPlacement(),
  });
  const onSceneReady = useCallback((scene: SceneHandle | null) => {
    sceneRef.current = scene;
  }, []);

  useEffect(() => {
    if (overlay?.kind !== "item-tip") return;
    const timer = setTimeout(() => setOverlay(null), TOOLTIP_MS);
    return () => clearTimeout(timer);
  }, [overlay]);

  useEffect(() => {
    if (!overlay) return;
    // Capture phase: Esc closes the open dialog first, before leaving edit/place mode.
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      event.preventDefault();
      setOverlay(null);
    };
    window.addEventListener("keydown", onKey, { capture: true });
    return () => window.removeEventListener("keydown", onKey, { capture: true });
  }, [overlay]);

  const { mode } = modeApi;
  const openPanel = overlay?.kind === "panel" ? overlay.panel : null;
  const closeOverlay = () => setOverlay(null);
  const togglePanel = (panel: PanelKind) => setOverlay(openPanel === panel ? null : { kind: "panel", panel });
  const selected = mode.kind === "edit" ? (snapshot.cafe.items.find((i) => i.id === mode.selectedId) ?? null) : null;
  const claimable = snapshot.progress.missions.filter((m) => m.completed && !m.claimed).length;

  const startBuy = (furnitureKey: string) => {
    setOverlay(null);
    modeApi.startBuy(furnitureKey);
  };
  const claim = async (missionKey: string) => {
    setClaimingKey(missionKey);
    await run(() => claimMission(missionKey));
    setClaimingKey(null);
  };

  return (
    <div className={cx("relative h-dvh w-full overflow-hidden select-none", pending && "cursor-progress")}>
      <SceneCanvas snapshot={snapshot} nowMs={nowMs} view={modeApi.sceneView} onReady={onSceneReady} {...handlers} />
      <TopBar snapshot={snapshot} pending={pending} music={music} />
      <ToastStack toasts={toasts} onDismiss={dismissToast} />

      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 flex justify-center p-2 sm:p-3">
        {mode.kind === "play" && (
          <Toolbar
            openPanel={openPanel}
            claimableMissions={claimable}
            onToggle={togglePanel}
            onEdit={() => {
              setOverlay(null);
              modeApi.toggleEdit();
            }}
          />
        )}
        {mode.kind === "edit" && (
          <EditBar
            selected={selected}
            pending={pending}
            onMove={() => selected && modeApi.startMove(selected.id)}
            onRotate={() => selected && void layout.rotateItem(selected.id)}
            onSell={() => selected && setOverlay({ kind: "sell", itemId: selected.id })}
            onShop={() => togglePanel("shop")}
            onDone={modeApi.back}
          />
        )}
        {mode.kind === "place" && (
          <PlacementBar
            placement={mode.placement}
            valid={modeApi.placementValid}
            pending={pending}
            onRotate={modeApi.rotatePlacement}
            onConfirm={() => void layout.confirmPlacement()}
            onCancel={modeApi.back}
          />
        )}
      </div>

      {openPanel === "shop" && (
        <ShopPanel
          snapshot={snapshot}
          pending={pending}
          onClose={closeOverlay}
          onBuyFurniture={startBuy}
          onUseSurface={layout.chooseSurface}
          onExpand={layout.expand}
        />
      )}
      {openPanel === "staff" && (
        <StaffPanel snapshot={snapshot} pending={pending} onClose={closeOverlay} onHire={() => void run(hireWaiter)} />
      )}
      {openPanel === "missions" && (
        <MissionsSheet
          missions={snapshot.progress.missions}
          claimingKey={claimingKey}
          onClaim={(key) => void claim(key)}
          onClose={closeOverlay}
        />
      )}
      {(overlay?.kind === "recipes" || overlay?.kind === "stove") && (
        <StoveModal
          snapshot={snapshot}
          stoveId={overlay.stoveId}
          view={overlay.kind === "recipes" ? "recipes" : "details"}
          nowMs={nowMs}
          pending={pending}
          kitchen={kitchen}
          onShowRecipes={() => setOverlay({ kind: "recipes", stoveId: overlay.stoveId })}
          onClose={closeOverlay}
        />
      )}
      {overlay?.kind === "item-tip" && mode.kind === "play" && (
        <ItemTooltip snapshot={snapshot} itemId={overlay.itemId} at={overlay.screen} />
      )}
      {overlay?.kind === "sell" && selected && (
        <SellDialog
          item={selected}
          pending={pending}
          onClose={closeOverlay}
          onConfirm={() => void layout.sellItem(selected.id).then(closeOverlay)}
        />
      )}
    </div>
  );
}
