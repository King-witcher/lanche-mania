"use client";

import type { RefObject } from "react";
import { shopKeyOf } from "@/modules/catalog";
import { countSeats, type CafeView } from "@/modules/cafe/client";
import { seatsForWaiters } from "@/modules/dining/client";
import { isUnsaved, storedCount } from "../interaction/layout-ops";
import { seatPreview } from "../interaction/screen-mode";
import type { LayoutActions } from "../interaction/use-layout-actions";
import type { StoveOffer } from "../interaction/stove-offer";
import type { ScreenModeApi } from "../interaction/use-screen-mode";
import type { SceneHandle } from "../scene/types";
import { EditBar } from "./edit-bar";
import { FollowItem } from "../scene/follow-item";
import { ItemActions } from "./item-actions";
import { PlacementBar } from "./placement-bar";

type EditHudProps = {
  cafe: CafeView;
  waiters: number;
  playerLevel: number;
  modeApi: ScreenModeApi;
  layout: LayoutActions;
  scene: RefObject<SceneHandle | null>;
  onShop: () => void;
  onChest: () => void;
  onSell: (itemId: string) => void;
  onImprove: (stoveId: string, offer: StoveOffer) => void;
};

/** Controls of the layout editor: the bottom bar and the actions next to the selected item. */
export function EditHud({ cafe, waiters, playerLevel, modeApi, layout, scene, onShop, onChest, onSell, onImprove }: EditHudProps) {
  const { mode } = modeApi;
  if (mode.kind === "play") return null;
  const waiterSeats = seatsForWaiters(waiters);

  if (mode.kind === "place") {
    return (
      <BottomBar>
        <PlacementBar
          placement={mode.placement}
          held={mode.held}
          valid={modeApi.placementValid}
          seats={seatPreview(cafe, mode.placement)}
          waiterSeats={waiterSeats}
          inChest={storedCount(cafe.stored, mode.placement.furnitureKey)}
          onRotate={modeApi.rotatePlacement}
          onConfirm={layout.confirmPlacement}
          onCancel={modeApi.back}
        />
      </BottomBar>
    );
  }

  const selected = cafe.items.find((item) => item.id === mode.selectedId && !isUnsaved(item.id));
  return (
    <>
      {selected && (
        <FollowItem key={selected.id} scene={scene} itemId={selected.id}>
          <ItemActions
            item={selected}
            playerLevel={playerLevel}
            canBuyAnother={layout.affordable(shopKeyOf(selected.furnitureKey))}
            onRotate={() => layout.rotateItem(selected.id)}
            onMove={() => modeApi.startMove(selected.id, { held: false })}
            onStore={() => layout.storeItem(selected.id)}
            onBuyAnother={() => modeApi.startPlacing(shopKeyOf(selected.furnitureKey), { near: selected, rotation: selected.rotation })}
            onImprove={(offer) => onImprove(selected.id, offer)}
            onSell={() => onSell(selected.id)}
          />
        </FollowItem>
      )}
      <BottomBar>
        <EditBar
          cafe={cafe}
          selected={selected ?? null}
          canUndo={layout.canUndo}
          onUndo={layout.undo}
          // `cafe.seats` is the server's; this one follows what was just moved.
          idleSeats={Math.max(0, countSeats(cafe) - waiterSeats)}
          onShop={onShop}
          onChest={onChest}
          onDone={modeApi.finishEdit}
        />
      </BottomBar>
    </>
  );
}

function BottomBar({ children }: { children: React.ReactNode }) {
  return <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 flex justify-center p-2 sm:p-3">{children}</div>;
}
