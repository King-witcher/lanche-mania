"use client";

import { sameContent } from "../clock/now-reader";
import { useNowValue } from "../clock/use-clock";
import { canEditPiece } from "../guide/tutorial";
import { ItemMenuCard } from "../hud/item-menu-card";
import { itemMenu, type ItemMenuAction } from "../interaction/item-menu";
import { isUnsaved } from "../interaction/layout-ops";
import { FollowItem } from "../scene/follow-item";
import type { OverlayContext } from "./overlay-context";

type ItemMenuOverlayProps = OverlayContext & { itemId: string };

/** The right-click menu next to its item, and what each entry does. */
export function ItemMenuOverlay({ itemId, ...context }: ItemMenuOverlayProps) {
  const { snapshot, cafe, tutorial, pending, scene, modeApi, cooking, layout, setOverlay, close } = context;
  const item = cafe.items.find(({ id }) => id === itemId);
  const menu = useNowValue(
    (nowMs) => (item && !isUnsaved(itemId) ? itemMenu(item, snapshot, nowMs, canEditPiece(tutorial, item.kind)) : null),
    sameContent,
  );
  if (!menu) return null;

  const pick = (action: ItemMenuAction) => {
    switch (action) {
      case "recipes":
        return setOverlay({ kind: "recipes", stoveId: itemId });
      case "details":
        return setOverlay({ kind: "stove", stoveId: itemId });
      case "season":
        return setOverlay({ kind: "item-tip", itemId });
      case "upgrade":
      case "swap":
        return setOverlay({ kind: action, itemId });
      case "discard":
      case "sell":
        return setOverlay({ kind: action, itemId });
      case "rotate":
        // Stays open: turning is often done more than once.
        return layout.rotateItem(itemId);
    }
    close();
    if (action === "serve" || action === "clean") cooking.empty(itemId);
    if (action === "edit") {
      layout.clearHistory();
      modeApi.select(itemId);
    }
    if (action === "move") modeApi.startMove(itemId, { held: false });
    if (action === "store") layout.storeItem(itemId);
  };

  return (
    <FollowItem key={itemId} scene={scene} itemId={itemId} avoidHud>
      <ItemMenuCard menu={menu} pending={pending} onPick={pick} onClose={close} />
    </FollowItem>
  );
}
