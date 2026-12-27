"use client";

import { useEffect, useRef } from "react";
import type { ItemMenu, ItemMenuAction, ItemMenuEntry } from "../interaction/item-menu";
import { ActionTile } from "../kit/action-tile";
import { cx, ui } from "../theme";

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

  const row = (entries: readonly ItemMenuEntry[]) => (
    <div className="flex justify-center">
      {entries.map(({ action, icon, label, name, disabled }) => (
        <ActionTile key={action} icon={icon ?? action} label={label} name={name} disabled={pending || disabled} onClick={() => onPick(action)} />
      ))}
    </div>
  );
  // A single one does not take a line of its own.
  const isOneRow = menu.changes.length < 2;

  return (
    <div
      ref={ref}
      role="group"
      aria-label={menu.title}
      onContextMenu={(event) => event.preventDefault()}
      className={cx(ui.tip, "pointer-events-auto p-0.5")}
    >
      <p className="gm-title mb-0.5 text-center text-base leading-tight">{menu.title}</p>
      {isOneRow ? (
        row([...menu.changes, ...menu.layout])
      ) : (
        <>
          {row(menu.changes)}
          <div className="mt-1 border-t border-dashed border-[#c99a62] pt-1">{row(menu.layout)}</div>
        </>
      )}
      {menu.hasFood && <p className={cx("text-center text-xs", ui.muted)}>Com comida, não dá para guardar nem vender.</p>}
    </div>
  );
}
