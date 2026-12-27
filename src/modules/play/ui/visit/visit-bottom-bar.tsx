"use client";

import { Tool } from "../hud/toolbar";
import { cx, ui } from "../theme";

type VisitBottomBarProps = {
  neighborsOpen: boolean;
  onHome: () => void;
  onToggleNeighbors: () => void;
};

/** Where to go from here: back home or to another neighbor. */
export function VisitBottomBar({ neighborsOpen, onHome, onToggleNeighbors }: VisitBottomBarProps) {
  return (
    <nav className={cx(ui.panel, "pointer-events-auto flex justify-center sm:gap-1")} aria-label="Visita">
      <Tool icon="gm-icon-logout" label="Voltar" onClick={onHome} />
      <Tool icon="gm-icon-neighbors" label="Vizinhos" pressed={neighborsOpen} onClick={onToggleNeighbors} />
    </nav>
  );
}
