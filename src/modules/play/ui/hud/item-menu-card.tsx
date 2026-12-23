"use client";

import { useEffect, useRef } from "react";
import type { ItemMenu, ItemMenuAction } from "../interaction/item-menu";
import { cx, ui } from "../theme";

const TONES: Partial<Record<ItemMenuAction, string>> = {
  recipes: ui.primary,
  serve: ui.primary,
  clean: ui.primary,
  season: ui.primary,
  upgrade: ui.gold,
  swap: ui.gold,
  discard: ui.danger,
  sell: ui.danger,
};

/** The same for every item: two per line, so the menu does not cover the room. */
const PIECE_ACTIONS: readonly ItemMenuAction[] = ["move", "rotate", "store", "sell"];

type ItemMenuCardProps = {
  menu: ItemMenu;
  pending: boolean;
  onPick: (action: ItemMenuAction) => void;
  onClose: () => void;
};

/** The right-click menu of an item. Any press outside closes it, like the menus of the computer. */
export function ItemMenuCard({ menu, pending, onPick, onClose }: ItemMenuCardProps) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Capture phase: a right click on another item closes this menu first and then opens its own.
    const onPress = (event: PointerEvent) => {
      if (!ref.current?.contains(event.target as Node)) onClose();
    };
    window.addEventListener("pointerdown", onPress, { capture: true });
    return () => window.removeEventListener("pointerdown", onPress, { capture: true });
  }, [onClose]);

  return (
    <div
      ref={ref}
      role="group"
      aria-label={menu.title}
      onContextMenu={(event) => event.preventDefault()}
      className={cx(ui.tip, "pointer-events-auto flex w-60 flex-wrap gap-1 p-1 text-sm")}
    >
      <p className="gm-title w-full text-center text-base leading-tight">{menu.title}</p>
      {menu.entries.map(({ action, label, disabled }) => (
        <button
          key={action}
          type="button"
          onClick={() => onPick(action)}
          disabled={pending || disabled}
          className={cx(ui.button, TONES[action], PIECE_ACTIONS.includes(action) ? "flex-1 whitespace-nowrap" : "w-full")}
        >
          {label}
        </button>
      ))}
      {menu.hasFood && <p className={cx("w-full text-center text-xs", ui.muted)}>Esvazie para guardar ou vender.</p>}
    </div>
  );
}
