"use client";

import type { PanelKind } from "../interaction/overlay";
import { cx, ui } from "../theme";

type ToolbarProps = {
  openPanel: PanelKind | null;
  /** Rewards to claim there, plus today's stamp on the loyalty card. */
  missionsBadge: number;
  /** A goal the player has not looked at yet. */
  missionsNews: boolean;
  /** Button the current mission points at. */
  highlight: PanelKind | null;
  onToggle: (panel: PanelKind) => void;
};

/** From the counter outwards: cook, furnish, staff, then goals and the neighborhood. */
export function Toolbar({ openPanel, missionsBadge, missionsNews, highlight, onToggle }: ToolbarProps) {
  const panelTool = (panel: PanelKind, label: string, badge = 0, news = false) => (
    <Tool
      icon={`gm-icon-${panel}`}
      label={label}
      badge={badge}
      news={news}
      pressed={openPanel === panel}
      highlighted={highlight === panel}
      onClick={() => onToggle(panel)}
    />
  );

  return (
    <nav className={cx(ui.panel, "pointer-events-auto flex justify-center sm:gap-1")} aria-label="Ferramentas">
      {panelTool("menu", "Cardápio")}
      {panelTool("shop", "Loja")}
      {panelTool("staff", "Equipe")}
      {panelTool("missions", "Missões", missionsBadge, missionsNews)}
      {panelTool("neighbors", "Vizinhos")}
    </nav>
  );
}

type ToolProps = { icon: string; label: string; badge?: number; news?: boolean; pressed?: boolean; highlighted?: boolean; onClick: () => void };

/** The icon rises above the wooden sign; the label sits on the paper. */
export function Tool({ icon, label, badge = 0, news = false, pressed, highlighted, onClick }: ToolProps) {
  return (
    <button type="button" onClick={onClick} aria-pressed={pressed} className={cx("gm-tool relative w-16 px-1 pb-0.5 sm:w-20", highlighted && "gm-guide-pulse")}>
      <span aria-hidden className={cx("gm-icon -mt-5 size-12 sm:-mt-7 sm:size-15", icon)} />
      <span className="text-sm leading-tight sm:text-base">{label}</span>
      {badge > 0 && (
        <span className="absolute -top-6 right-0 grid size-6 place-items-center rounded-full border-2 border-[#3b2414] bg-[#d9534f] text-sm leading-none text-white">
          {badge}
        </span>
      )}
      {badge === 0 && news && (
        <span className="absolute -top-5 right-1 size-3.5 rounded-full border-2 border-[#3b2414] bg-[#d9534f]">
          <span className="sr-only">tem novidade</span>
        </span>
      )}
    </button>
  );
}
