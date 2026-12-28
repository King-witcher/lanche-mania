"use client";

import { showsPanel, type TutorialStage } from "../guide/tutorial";
import type { PanelKind } from "../interaction/overlay";
import { cx, ui } from "../theme";

type ToolbarProps = {
  openPanel: PanelKind | null;
  /** Rewards to claim there. */
  missionsBadge: number;
  /** A goal the player has not looked at yet. */
  missionsNews: boolean;
  /** Letters to read and presents to open. */
  newMail: number;
  /** A beginner only sees the buttons of the current step. */
  tutorial: TutorialStage;
  /** From the level of the first seasoning on. */
  hasPantry: boolean;
  /** Button the current mission points at. */
  highlight: PanelKind | null;
  onToggle: (panel: PanelKind) => void;
  /** Opens the layout editor, where the chest is. Missing while a beginner has nothing to arrange. */
  onDecorate?: () => void;
};

/** From the counter outwards: cook, buy and arrange, then goals and the neighborhood. Six is what a phone has room for. */
export function Toolbar({ openPanel, missionsBadge, missionsNews, newMail, tutorial, hasPantry, highlight, onToggle, onDecorate }: ToolbarProps) {
  const panelTool = (panel: PanelKind, label: string, badge = 0, news = false) =>
    showsPanel(tutorial, panel) && (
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
    <nav className={cx(ui.panel, "pointer-events-auto flex max-w-full min-w-0 justify-center sm:gap-1")} aria-label="Ferramentas">
      {panelTool("menu", "Cardápio")}
      {hasPantry && panelTool("pantry", "Despensa")}
      {panelTool("shop", "Loja")}
      {onDecorate && <Tool icon="gm-icon-decorate" label="Decorar" onClick={onDecorate} />}
      {panelTool("missions", "Missões", missionsBadge, missionsNews)}
      {panelTool("neighbors", "Vizinhos", newMail)}
    </nav>
  );
}

type ToolProps = { icon: string; label: string; badge?: number; news?: boolean; pressed?: boolean; highlighted?: boolean; onClick: () => void };

/** The icon rises above the wooden sign; the label sits on the paper. */
export function Tool({ icon, label, badge = 0, news = false, pressed, highlighted, onClick }: ToolProps) {
  return (
    <button type="button" onClick={onClick} aria-pressed={pressed} className={cx("gm-tool relative min-w-0 px-0.5 pb-0.5 sm:px-1", "w-16 sm:w-20", highlighted && "gm-guide-pulse")}>
      <span aria-hidden className={cx("gm-icon -mt-5 size-12 sm:-mt-7 sm:size-15", icon)} />
      <span className="text-[clamp(0.7rem,3.3vw,0.875rem)] leading-tight sm:text-base">{label}</span>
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
