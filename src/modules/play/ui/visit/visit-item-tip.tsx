"use client";

import { findFurniture, findRecipe } from "@/modules/catalog";
import { formatDuration, msUntilReady, stoveStatusAt, type StoveView } from "@/modules/kitchen/client";
import type { VisitSnapshot } from "../../application/visit-snapshot";
import type { ScreenPoint } from "../scene/types";
import { cx, ui } from "../theme";
import { stoveHelpAt } from "./stove-help";

type VisitItemTipProps = { snapshot: VisitSnapshot; itemId: string; nowMs: number; at: ScreenPoint };

/** Small card next to a clicked item of the neighbor's café: what it is and what the host is doing with it. */
export function VisitItemTip({ snapshot, itemId, nowMs, at }: VisitItemTipProps) {
  const item = snapshot.cafe.items.find((i) => i.id === itemId);
  const furniture = item && findFurniture(item.furnitureKey);
  if (!item || !furniture) return null;
  const stove = snapshot.kitchen.stoves.find((s) => s.id === itemId);
  const counter = snapshot.kitchen.counters.find((c) => c.id === itemId);

  return (
    <div
      role="status"
      className={cx(ui.tip, "pointer-events-none absolute z-30 w-64 -translate-x-1/2 -translate-y-[calc(100%+12px)] p-1.5 text-sm")}
      style={{ left: at.x, top: at.y }}
    >
      <p className="gm-title text-base">{furniture.name}</p>
      {stove && <p className={ui.muted}>{stoveLine(stove, nowMs)}</p>}
      {stove && snapshot.allowance.helpsLeft > 0 && !stoveHelpAt(stove, nowMs) && (
        <p className={cx("mt-1", ui.muted)}>Dá para ajudar quando houver um prato em preparo ou estragado aqui.</p>
      )}
      {counter && <p className={ui.muted}>Balcão vazio. Volte quando {snapshot.host.displayName} servir um prato.</p>}
      {!stove && !counter && furniture.decorScore > 0 && <p className={ui.muted}>+{furniture.decorScore} de decoração</p>}
    </div>
  );
}

function stoveLine(stove: StoveView, nowMs: number): string {
  const dish = stove.recipeKey ? findRecipe(stove.recipeKey)?.name : undefined;
  switch (stoveStatusAt(stove, nowMs)) {
    case "empty":
      return "Fogão livre.";
    case "cooking":
      return `${dish ?? "Prato"} cozinhando: pronto em ${formatDuration(msUntilReady(stove, nowMs) ?? 0)}.`;
    case "ready":
      return `${dish ?? "Prato"} pronto, esperando o dono servir.`;
    case "preparing":
      return `${dish ?? "Prato"} em preparo. Clique para ajudar.`;
    case "spoiled":
      return "Prato estragado. Clique para limpar o fogão.";
  }
}
