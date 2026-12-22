"use client";

import type { RefObject } from "react";
import type { CafeView } from "@/modules/cafe/client";
import { isUnsaved } from "../interaction/layout-ops";
import { seatPreview } from "../interaction/screen-mode";
import type { LayoutActions } from "../interaction/use-layout-actions";
import type { ScreenModeApi } from "../interaction/use-screen-mode";
import type { SceneHandle } from "../scene/types";
import { EditBar } from "./edit-bar";
import { FollowItem } from "../scene/follow-item";
import { ItemActions } from "./item-actions";
import { PlacementBar } from "./placement-bar";

type EditHudProps = {
  cafe: CafeView;
  modeApi: ScreenModeApi;
  layout: LayoutActions;
  scene: RefObject<SceneHandle | null>;
  onShop: () => void;
  onSell: (itemId: string) => void;
};

/** Controls of the layout editor: the bottom bar and the actions next to the selected item. */
export function EditHud({ cafe, modeApi, layout, scene, onShop, onSell }: EditHudProps) {
  const { mode } = modeApi;
  if (mode.kind === "play") return null;

  if (mode.kind === "place") {
    return (
      <BottomBar>
        <PlacementBar
          placement={mode.placement}
          held={mode.held}
          valid={modeApi.placementValid}
          seats={seatPreview(cafe, mode.placement)}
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
            canBuyAnother={layout.affordable(selected.furnitureKey)}
            onRotate={() => layout.rotateItem(selected.id)}
            onMove={() => modeApi.startMove(selected.id, { held: false })}
            onBuyAnother={() => modeApi.startBuy(selected.furnitureKey, { near: selected, rotation: selected.rotation })}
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
          onShop={onShop}
          onDone={modeApi.finishEdit}
        />
      </BottomBar>
    </>
  );
}

function BottomBar({ children }: { children: React.ReactNode }) {
  return <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 flex justify-center p-2 sm:p-3">{children}</div>;
}
