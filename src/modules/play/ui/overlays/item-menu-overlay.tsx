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
  const { snapshot, cafe, tutorial, pending, scene, modeApi, layout, setOverlay, close } = context;
  const item = cafe.items.find(({ id }) => id === itemId);
  // The tutorial keeps the first pieces as they are.
  const menu = useNowValue(
    (nowMs) => (item && !isUnsaved(itemId) && canEditPiece(tutorial, item.kind) ? itemMenu(item, snapshot, nowMs) : null),
    sameContent,
  );
  if (!menu) return null;

  const pick = (action: ItemMenuAction) => {
    switch (action) {
      case "upgrade":
      case "swap":
      case "discard":
      case "sell":
        return setOverlay({ kind: action, itemId });
      case "rotate":
        // Stays open: turning is often done more than once.
        return layout.rotateItem(itemId);
    }
    close();
    if (action === "move") modeApi.startMove(itemId, { held: false });
    if (action === "store") layout.storeItem(itemId);
  };

  return (
    <FollowItem key={itemId} scene={scene} itemId={itemId} avoidHud>
      <ItemMenuCard menu={menu} pending={pending} onPick={pick} onClose={close} />
    </FollowItem>
  );
}
