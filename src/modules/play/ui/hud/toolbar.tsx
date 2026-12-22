"use client";

import type { PanelKind } from "../interaction/overlay";
import { cx, ui } from "../theme";

type ToolbarProps = {
  openPanel: PanelKind | null;
  claimableMissions: number;
  onToggle: (panel: PanelKind) => void;
  onEdit: () => void;
};

export function Toolbar({ openPanel, claimableMissions, onToggle, onEdit }: ToolbarProps) {
  const tab = (panel: PanelKind, label: string, badge = 0) => (
    <button
      type="button"
      onClick={() => onToggle(panel)}
      aria-pressed={openPanel === panel}
      className={cx(ui.button, "relative px-4 py-2", openPanel === panel ? ui.primary : ui.wood)}
    >
      {label}
      {badge > 0 && (
        <span className="absolute -top-2 -right-2 grid min-w-5 place-items-center rounded-full bg-[#2f9e6e] px-1 text-xs text-white ring-2 ring-white">
          {badge}
        </span>
      )}
    </button>
  );

  return (
    <nav className={cx(ui.panel, "pointer-events-auto flex flex-wrap justify-center gap-2 p-2")} aria-label="Ferramentas">
      {tab("shop", "Loja")}
      <button type="button" onClick={onEdit} className={cx(ui.button, ui.wood, "px-4 py-2")}>
        Editar
      </button>
      {tab("missions", "Missões", claimableMissions)}
      {tab("staff", "Equipe")}
    </nav>
  );
}
