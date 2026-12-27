"use client";

import { findFurniture } from "@/modules/catalog";
import { countSeats, type CafeView } from "@/modules/cafe/client";
import { seatsForWaiters } from "@/modules/dining/client";
import type { KeepsakeView } from "@/modules/social/client";
import { isUnsaved, storedCount } from "../interaction/layout-ops";
import { roomSpaceFor } from "../interaction/room-space";
import type { LayoutActions } from "../interaction/use-layout-actions";
import { replacedIn } from "../interaction/screen-mode";
import type { ScreenModeApi } from "../interaction/use-screen-mode";
import { idleChairText, roomFullText } from "../room-space-text";
import { BottomBar } from "./bottom-bar";
import { BuyAnother } from "./buy-another";
import { EditBar } from "./edit-bar";
import { PlacementBar } from "./placement-bar";

type EditHudProps = {
  cafe: CafeView;
  keepsakes: readonly KeepsakeView[];
  waiters: number;
  playerLevel: number;
  modeApi: ScreenModeApi;
  layout: LayoutActions;
  onShop: () => void;
  onChest: () => void;
  onSell: (itemId: string) => void;
};

/** Controls of the layout editor: one bar at the bottom, for what is in hand or for the room. */
export function EditHud({ cafe, keepsakes, waiters, playerLevel, modeApi, layout, onShop, onChest, onSell }: EditHudProps) {
  const { mode } = modeApi;
  if (mode.kind !== "edit" && mode.kind !== "place") return null;

  if (mode.kind === "place") {
    const { furnitureKey, movingItemId } = mode.placement;
    const replacing = replacedIn(cafe, mode.placement) !== undefined;
    const isNewChair = !movingItemId && !replacing && findFurniture(furnitureKey)?.kind === "chair";
    return (
      <BottomBar>
        <PlacementBar
          placement={mode.placement}
          keepsakes={keepsakes}
          held={mode.held}
          valid={modeApi.placementValid}
          replacing={replacing}
          inChest={storedCount(cafe.stored, furnitureKey)}
          warning={isNewChair ? idleChairText(countSeats(cafe), waiters) : null}
          onRotate={modeApi.rotatePlacement}
          onConfirm={layout.confirmPlacement}
          onCancel={modeApi.back}
        />
      </BottomBar>
    );
  }

  const selected = cafe.items.find((item) => item.id === mode.selectedId && !isUnsaved(item.id));
  const bought = selected ? undefined : mode.bought;
  const boughtPiece = bought && findFurniture(bought.furnitureKey);
  const space = bought && roomSpaceFor(cafe, bought.furnitureKey, waiters);
  return (
    <BottomBar>
      <EditBar
        cafe={cafe}
        selected={selected ?? null}
        keepsakes={keepsakes}
        buyAnother={
          bought &&
          boughtPiece && (
            <BuyAnother
              piece={boughtPiece}
              affordable={layout.affordable(bought.furnitureKey)}
              roomFull={space && space.kind !== "free" ? roomFullText(boughtPiece.kind, space.limit, { waiters, level: playerLevel }) : null}
              onBuy={() => layout.buyAnother(bought)}
            />
          )
        }
        showChest={!bought || space?.kind !== "free"}
        canUndo={layout.canUndo}
        onUndo={layout.undo}
        // `cafe.seats` is the server's; this one follows what was just moved.
        idleSeats={Math.max(0, countSeats(cafe) - seatsForWaiters(waiters))}
        onRotate={() => selected && layout.rotateItem(selected.id)}
        onStore={() => selected && layout.storeItem(selected.id)}
        onSell={() => selected && onSell(selected.id)}
        onShop={onShop}
        onChest={onChest}
        onDone={modeApi.finishEdit}
      />
    </BottomBar>
  );
}
