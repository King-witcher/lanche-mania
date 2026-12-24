"use client";

import { countSeats, type CafeView } from "@/modules/cafe/client";
import { seatsForWaiters } from "@/modules/dining/client";
import { isUnsaved, storedCount } from "../interaction/layout-ops";
import type { LayoutActions } from "../interaction/use-layout-actions";
import type { ScreenModeApi } from "../interaction/use-screen-mode";
import { EditBar } from "./edit-bar";
import { PlacementBar } from "./placement-bar";

type EditHudProps = {
  cafe: CafeView;
  waiters: number;
  playerLevel: number;
  modeApi: ScreenModeApi;
  layout: LayoutActions;
  onShop: () => void;
  onChest: () => void;
  onSell: (itemId: string) => void;
};

/** Controls of the layout editor: one bar at the bottom, for what is in hand or for the room. */
export function EditHud({ cafe, waiters, playerLevel, modeApi, layout, onShop, onChest, onSell }: EditHudProps) {
  const { mode } = modeApi;
  if (mode.kind === "play" || mode.kind === "use") return null;

  if (mode.kind === "place") {
    return (
      <BottomBar>
        <PlacementBar
          placement={mode.placement}
          playerLevel={playerLevel}
          held={mode.held}
          valid={modeApi.placementValid}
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
    <BottomBar>
      <EditBar
        cafe={cafe}
        selected={selected ?? null}
        canUndo={layout.canUndo}
        onUndo={layout.undo}
        // `cafe.seats` is the server's; this one follows what was just moved.
        idleSeats={Math.max(0, countSeats(cafe) - seatsForWaiters(waiters))}
        onRotate={() => selected && layout.rotateItem(selected.id)}
        onStore={() => selected && layout.storeItem(selected.id)}
        onPaint={(furnitureKey) => selected && layout.paintItem(selected.id, furnitureKey)}
        onPaintAll={() => selected && layout.paintAllLike(selected.furnitureKey)}
        onSell={() => selected && onSell(selected.id)}
        onShop={onShop}
        onChest={onChest}
        onDone={modeApi.finishEdit}
      />
    </BottomBar>
  );
}

function BottomBar({ children }: { children: React.ReactNode }) {
  return <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 flex justify-center p-2 sm:p-3">{children}</div>;
}
