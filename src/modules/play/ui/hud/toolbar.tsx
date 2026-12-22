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
  const panelTool = (panel: PanelKind, label: string, badge = 0) => (
    <Tool icon={`gm-icon-${panel}`} label={label} badge={badge} pressed={openPanel === panel} onClick={() => onToggle(panel)} />
  );

  return (
    <nav className={cx(ui.panel, "pointer-events-auto flex justify-center sm:gap-1")} aria-label="Ferramentas">
      {panelTool("shop", "Loja")}
      <Tool icon="gm-icon-edit" label="Editar" onClick={onEdit} />
      {panelTool("missions", "Missões", claimableMissions)}
      {panelTool("staff", "Equipe")}
      {panelTool("neighbors", "Vizinhos")}
    </nav>
  );
}

type ToolProps = { icon: string; label: string; badge?: number; pressed?: boolean; onClick: () => void };

/** The icon rises above the wooden sign; the label sits on the paper. */
export function Tool({ icon, label, badge = 0, pressed, onClick }: ToolProps) {
  return (
    <button type="button" onClick={onClick} aria-pressed={pressed} className="gm-tool relative w-16 px-1 pb-0.5 sm:w-20">
      <span aria-hidden className={cx("gm-icon -mt-5 size-12 sm:-mt-7 sm:size-15", icon)} />
      <span className="text-sm leading-tight sm:text-base">{label}</span>
      {badge > 0 && (
        <span className="absolute -top-6 right-0 grid size-6 place-items-center rounded-full border-2 border-[#3b2414] bg-[#d9534f] text-sm leading-none text-white">
          {badge}
        </span>
      )}
    </button>
  );
}
