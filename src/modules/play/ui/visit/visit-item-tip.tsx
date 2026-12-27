"use client";

import { findFurniture, findRecipe } from "@/modules/catalog";
import { formatDuration, msUntilReady, stoveStatusAt, type StoveView } from "@/modules/kitchen/client";
import type { VisitSnapshot } from "../../application/contracts/visit-snapshot";
import { useNowValue } from "../clock/use-clock";
import { pieceNameOf, plaqueText } from "../gifts/gift-text";
import { cx, ui } from "../theme";
import { PieceCard } from "./piece-card";
import { takesHelpAt } from "./stove-help";

type VisitItemTipProps = { snapshot: VisitSnapshot; itemId: string };

/** Small card next to a clicked item of the neighbor's café: what it is and what the host is doing with it. */
export function VisitItemTip({ snapshot, itemId }: VisitItemTipProps) {
  const item = snapshot.cafe.items.find((i) => i.id === itemId);
  const furniture = item && findFurniture(item.furnitureKey);
  if (!item || !furniture) return null;
  const stove = snapshot.kitchen.stoves.find((s) => s.id === itemId);
  const counter = snapshot.kitchen.counters.find((c) => c.id === itemId);

  const plaque = plaqueText(furniture.key, snapshot.keepsakes, { neighbors: snapshot.neighbors, myId: snapshot.visitor.player.id });
  const recipeKey = (stove ?? counter)?.recipeKey;

  return (
    <div role="status" className={cx(ui.tip, "pointer-events-none w-64 p-1.5 text-sm")}>
      {snapshot.host.isResident ? (
        <PieceCard piece={furniture} recipeKey={recipeKey} playerLevel={snapshot.visitor.level} />
      ) : (
        <>
          <p className="gm-title text-base">{pieceNameOf(furniture, snapshot.keepsakes)}</p>
          {plaque && <p className="font-semibold wrap-anywhere">{plaque}</p>}
          {stove && <StoveLines stove={stove} canHelp={snapshot.allowance.helpsLeft > 0} />}
          {counter && <p className={ui.muted}>Balcão vazio. Volte quando {snapshot.host.displayName} servir um prato.</p>}
        </>
      )}
    </div>
  );
}

function StoveLines({ stove, canHelp }: { stove: StoveView; canHelp: boolean }) {
  const line = useNowValue((nowMs) => stoveLine(stove, nowMs));
  const takesHelp = useNowValue((nowMs) => takesHelpAt(stove, nowMs));
  return (
    <>
      <p className={ui.muted}>{line}</p>
      {canHelp && !takesHelp && <p className={cx("mt-1", ui.muted)}>Dá para ajudar quando houver um prato estragado aqui.</p>}
    </>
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
    case "spoiled":
      return "Prato estragado.";
  }
}
