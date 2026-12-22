"use client";

import { Tool } from "../hud/toolbar";
import { cx, ui } from "../theme";

type VisitBottomBarProps = {
  helpsLeft: number;
  /** Some stove takes help right now. */
  canHelp: boolean;
  neighborsOpen: boolean;
  onToggleNeighbors: () => void;
};

export function VisitBottomBar({ helpsLeft, canHelp, neighborsOpen, onToggleNeighbors }: VisitBottomBarProps) {
  return (
    <nav
      className={cx(ui.panel, "pointer-events-auto flex flex-wrap items-center justify-center gap-3 px-1")}
      aria-label="Visita"
    >
      <p className={cx("px-2 text-sm", ui.muted)}>Clique num balcão para comer. {helpHint(helpsLeft, canHelp)}</p>
      <Tool icon="gm-icon-neighbors" label="Vizinhos" pressed={neighborsOpen} onClick={onToggleNeighbors} />
    </nav>
  );
}

function helpHint(helpsLeft: number, canHelp: boolean): string {
  if (helpsLeft <= 0) return "Suas ajudas aqui acabaram por enquanto.";
  if (canHelp) return "Para ajudar, clique num fogão com “Ajudar” ou “Limpar”.";
  return "Nenhum fogão precisa de ajuda agora.";
}
