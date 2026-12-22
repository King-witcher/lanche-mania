"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { ActionResult, GameSnapshot } from "../application/snapshot";
import { claimAllMissions, claimMission, hireWaiter, setFavoriteNeighbor, stampLoyaltyCard } from "./actions";
import { useBackgroundMusic } from "./audio/use-background-music";
import { EditHud } from "./edit/edit-hud";
import { SellDialog } from "./edit/sell-dialog";
import { currentGuide } from "./guide/current-guide";
import { GuideBalloon } from "./guide/guide-balloon";
import { guidePanel, guideOverlay } from "./guide/guide-target";
import { MissionCard } from "./guide/mission-card";
import { ItemTooltip } from "./hud/item-tooltip";
import { ToastStack } from "./hud/toast-stack";
import { Toolbar } from "./hud/toolbar";
import { TopBar } from "./hud/top-bar";
import type { Overlay, PanelKind } from "./interaction/overlay";
import { LevelUpDialog } from "./level-up/level-up-dialog";
import { useLevelUp } from "./level-up/use-level-up";
import { useEditKeys } from "./interaction/use-edit-keys";
import { useKitchenActions } from "./interaction/use-kitchen-actions";
import { useLayoutActions } from "./interaction/use-layout-actions";
import { useLayoutQueue } from "./interaction/use-layout-queue";
import { useSceneHandlers } from "./interaction/use-scene-handlers";
import { useScreenMode } from "./interaction/use-screen-mode";
import { DiscardDialog } from "./panels/discard-dialog";
import { LoyaltyDialog } from "./panels/loyalty-dialog";
import { MenuModal } from "./panels/menu-modal";
import { MissionsSheet } from "./panels/missions-sheet";
import { NeighborsPanel } from "./panels/neighbors-panel";
import { ShopPanel } from "./panels/shop-panel";
import { StaffPanel } from "./panels/staff-panel";
import { StoveModal } from "./panels/stove-modal";
import { FollowItem } from "./scene/follow-item";
import { SceneCanvas } from "./scene/scene-canvas";
import type { SceneHandle } from "./scene/types";
import { cityNeighbors } from "./state/city-neighbors";
import { useDailyCard } from "./state/use-daily-card";
import { useGame } from "./state/use-game";
import { cx } from "./theme";
import { visitHref } from "./visit-href";

const TOOLTIP_MS = 6_000;

/** The whole game screen: full-screen scene with the HUD and panels on top. */
export function GameScreen({ initialSnapshot }: { initialSnapshot: GameSnapshot }) {
  const { snapshot, guests, missed, settleGuest, nowMs, pending, run, toasts, pushToast, dismissToast } = useGame(initialSnapshot);
  const queue = useLayoutQueue(run, snapshot.cafe);
  const { cafe } = queue;
  const modeApi = useScreenMode(cafe);
  const music = useBackgroundMusic();
  const [overlay, setOverlay] = useState<Overlay>(null);
  const [claiming, setClaiming] = useState(false);
  const sceneRef = useRef<SceneHandle | null>(null);
  const router = useRouter();
  const { levelUp, known: levelUpKnown, dismiss: dismissLevelUp } = useLevelUp(snapshot.player.id, snapshot.progress.level);

  const dailyCard = useDailyCard(snapshot);

  const visit = (neighborId: string) => {
    const neighbor = snapshot.neighbors.find((n) => n.id === neighborId);
    if (!neighbor) return;
    pushToast(`Indo até ${neighbor.displayName}...`, "info");
    router.push(visitHref(neighbor.username));
  };

  const kitchen = useKitchenActions(run, sceneRef);
  const layout = useLayoutActions({ run, queue, wallet: snapshot.wallet, modeApi, notify: pushToast });
  const handlers = useSceneHandlers({
    snapshot,
    nowMs,
    pending,
    modeApi,
    kitchen,
    layout,
    setOverlay,
    visit,
  });
  const askToSell = useCallback((itemId: string) => setOverlay({ kind: "sell", itemId }), []);
  // The item may have been sold on another device: then there is no dialog to show.
  const selling = overlay?.kind === "sell" ? cafe.items.find((i) => i.id === overlay.itemId) : undefined;
  useEditKeys({ enabled: overlay === null || (overlay.kind === "sell" && !selling), modeApi, layout, askToSell });
  const sceneSnapshot = useMemo(
    () => ({ ...snapshot, cafe, guests, missed, city: cityNeighbors(snapshot.neighbors) }),
    [snapshot, cafe, guests, missed],
  );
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
  const askToDiscard = (itemId: string) => setOverlay({ kind: "discard", itemId });
  // It waits for the player to finish what is open.
  const celebrating = mode.kind === "play" && overlay === null ? levelUp : null;
  const stamping = mode.kind === "play" && overlay === null && levelUpKnown && !levelUp && dailyCard.open;
  const guide = currentGuide(snapshot, nowMs);
  // While a panel is open or the layout is being edited, nothing points at the scene.
  const pointedAt = guide?.pointing && mode.kind === "play" && overlay === null && !celebrating && !stamping ? guide.step.target : null;
  const togglePanel = (panel: PanelKind) => {
    // The blinking shop button opens where the mission points.
    const shopSection = pointedAt?.kind === "shop" ? pointedAt.section : undefined;
    setOverlay(openPanel === panel ? null : { kind: "panel", panel, shopSection });
  };
  const claimable = snapshot.progress.missions.filter((m) => m.completed && !m.claimed).length;

  const startBuy = (furnitureKey: string) => {
    setOverlay(null);
    modeApi.startPlacing(furnitureKey);
  };
  const placeStored = (furnitureKey: string) => {
    setOverlay(null);
    modeApi.startPlacing(furnitureKey, { fromChest: true });
  };
  const startEdit = (itemId: string) => {
    setOverlay(null);
    layout.clearHistory();
    modeApi.select(itemId);
  };
  const claim = async (action: () => Promise<ActionResult>) => {
    setClaiming(true);
    await run(action);
    setClaiming(false);
  };

  const stampFromMissions = () => {
    // Stamped here, so it no longer has to open by itself.
    dailyCard.close();
    void claim(stampLoyaltyCard);
  };
  const loyaltyCard = {
    loyalty: snapshot.loyalty,
    level: snapshot.progress.level,
    stamping: claiming || pending,
    onStamp: () => void claim(stampLoyaltyCard),
  };

  return (
    <div className={cx("relative h-dvh w-full overflow-hidden select-none", pending && mode.kind === "play" && "cursor-progress")}>
      <SceneCanvas
        snapshot={sceneSnapshot}
        nowMs={nowMs}
        view={modeApi.sceneView}
        onReady={onSceneReady}
        onGuestSettled={settleGuest}
        {...handlers}
      />
      {guide && pointedAt?.kind === "stove" && (
        <GuideBalloon scene={sceneRef} stoveId={pointedAt.stoveId} text={guide.step.text} />
      )}
      <div className="pointer-events-none absolute inset-x-0 top-0 z-20">
        <TopBar snapshot={snapshot} pending={pending} music={music} />
        {guide && mode.kind === "play" && (
          <div className="flex px-2 sm:px-3">
            <MissionCard
              guide={guide}
              pending={pending}
              onClaim={() => void claim(claimAllMissions)}
              onShow={(target) => setOverlay(guideOverlay(target, snapshot, nowMs))}
            />
          </div>
        )}
      </div>
      <ToastStack toasts={toasts} onDismiss={dismissToast} />

      {mode.kind === "play" ? (
        <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 flex justify-center p-2 sm:p-3">
          <Toolbar
            openPanel={openPanel}
            missionsBadge={claimable + (snapshot.loyalty.canStamp ? 1 : 0)}
            highlight={guidePanel(pointedAt)}
            onToggle={togglePanel}
          />
        </div>
      ) : (
        <EditHud
          cafe={cafe}
          waiters={snapshot.dining.waiters.length}
          modeApi={modeApi}
          layout={layout}
          scene={sceneRef}
          onShop={() => togglePanel("shop")}
          onChest={() => setOverlay({ kind: "panel", panel: "shop", shopSection: "chest" })}
          onSell={askToSell}
        />
      )}

      {openPanel === "menu" && (
        <MenuModal
          snapshot={snapshot}
          nowMs={nowMs}
          wantedRecipeKey={guide?.wantedRecipeKey}
          kitchen={kitchen}
          onClose={closeOverlay}
        />
      )}
      {openPanel === "shop" && (
        <ShopPanel
          snapshot={snapshot}
          stored={cafe.stored}
          pending={pending}
          initialSection={overlay?.kind === "panel" ? overlay.shopSection : undefined}
          initialLine={overlay?.kind === "panel" ? overlay.shopLine : undefined}
          wantedSection={guide?.wantedShopSection ?? null}
          onClose={closeOverlay}
          onBuyFurniture={startBuy}
          onUseSurface={layout.chooseSurface}
          onExpand={layout.expand}
          onPlaceStored={placeStored}
        />
      )}
      {openPanel === "staff" && (
        <StaffPanel snapshot={snapshot} pending={pending} onClose={closeOverlay} onHire={() => void run(hireWaiter)} />
      )}
      {openPanel === "missions" && (
        <MissionsSheet
          missions={snapshot.progress.missions}
          loyaltyCard={{ ...loyaltyCard, onStamp: stampFromMissions }}
          claiming={claiming}
          onClaim={(key) => void claim(() => claimMission(key))}
          onClaimAll={() => void claim(claimAllMissions)}
          onClose={closeOverlay}
        />
      )}
      {openPanel === "neighbors" && (
        <NeighborsPanel
          neighbors={snapshot.neighbors}
          pending={pending}
          onFavorite={(id, favorite) => void run(() => setFavoriteNeighbor(id, favorite))}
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
          wantedRecipeKey={guide?.wantedRecipeKey}
          kitchen={kitchen}
          onShowRecipes={() => setOverlay({ kind: "recipes", stoveId: overlay.stoveId })}
          onDiscard={() => askToDiscard(overlay.stoveId)}
          onEdit={() => startEdit(overlay.stoveId)}
          onClose={closeOverlay}
        />
      )}
      {overlay?.kind === "item-tip" && mode.kind === "play" && (
        <FollowItem key={overlay.itemId} scene={sceneRef} itemId={overlay.itemId} avoidHud>
          <ItemTooltip
            snapshot={snapshot}
            itemId={overlay.itemId}
            onEdit={() => startEdit(overlay.itemId)}
            onDiscard={() => askToDiscard(overlay.itemId)}
          />
        </FollowItem>
      )}
      {overlay?.kind === "discard" && (
        <DiscardDialog
          snapshot={snapshot}
          itemId={overlay.itemId}
          nowMs={nowMs}
          pending={pending}
          onConfirm={(from) => void kitchen.discard(overlay.itemId, from).then((ok) => ok && closeOverlay())}
          onClose={closeOverlay}
        />
      )}
      {celebrating && <LevelUpDialog levelUp={celebrating} onClose={dismissLevelUp} onShow={setOverlay} />}
      {stamping && <LoyaltyDialog {...loyaltyCard} onClose={dailyCard.close} />}
      {selling && (
        <SellDialog
          item={selling}
          onClose={closeOverlay}
          onConfirm={() => {
            layout.sellItem(selling.id);
            closeOverlay();
          }}
        />
      )}
    </div>
  );
}
