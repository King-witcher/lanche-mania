"use client";

import { Tool } from "../hud/toolbar";
import { cx, ui } from "../theme";

type VisitBottomBarProps = {
  neighborsOpen: boolean;
  onHome: () => void;
  onToggleNeighbors: () => void;
  onShare: () => void;
};

/** Where to go from here: back home or to another neighbor; and showing this café to somebody. */
export function VisitBottomBar({ neighborsOpen, onHome, onToggleNeighbors, onShare }: VisitBottomBarProps) {
  return (
    <nav className={cx(ui.panel, "pointer-events-auto flex justify-center sm:gap-1")} aria-label="Visita">
      <Tool icon="gm-icon-home" label="Voltar" onClick={onHome} />
      <Tool icon="gm-icon-neighbors" label="Vizinhos" pressed={neighborsOpen} onClick={onToggleNeighbors} />
      <Tool icon="gm-icon-share" label="Compartilhar" wide onClick={onShare} />
    </nav>
  );
}
