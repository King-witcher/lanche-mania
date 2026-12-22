"use client";

import { findFurniture, findRecipe } from "@/modules/catalog";
import type { GameSnapshot } from "../../application/snapshot";
import type { ScreenPoint } from "../scene/types";
import { cx, ui } from "../theme";
import { PriceTag } from "./currency";

/** Small card next to a clicked counter or decoration. */
export function ItemTooltip({ snapshot, itemId, at }: { snapshot: GameSnapshot; itemId: string; at: ScreenPoint }) {
  const item = snapshot.cafe.items.find((i) => i.id === itemId);
  const furniture = item && findFurniture(item.furnitureKey);
  if (!item || !furniture) return null;
  const counter = snapshot.kitchen.counters.find((c) => c.id === itemId);
  const dish = counter?.recipeKey ? findRecipe(counter.recipeKey) : undefined;

  return (
    <div
      role="status"
      className={cx(ui.panel, "pointer-events-none absolute z-30 w-56 -translate-x-1/2 -translate-y-[calc(100%+12px)] px-3 py-2 text-sm")}
      style={{ left: at.x, top: at.y }}
    >
      <p className="font-bold">{furniture.name}</p>
      {item.kind === "counter" &&
        (dish && counter ? (
          <p>
            {dish.name}: <strong>{counter.servings}</strong> {counter.servings === 1 ? "porção" : "porções"} ·{" "}
            <PriceTag currency="coins" amount={counter.pricePerServing} /> cada
          </p>
        ) : (
          <p className={ui.muted}>Vazio. Sirva um prato pronto do fogão.</p>
        ))}
      {item.kind !== "counter" && furniture.decorScore > 0 && <p className={ui.muted}>+{furniture.decorScore} de decoração</p>}
      {(item.kind === "table" || item.kind === "chair") && (
        <p className={ui.muted}>Cadeira encostada numa mesa vira lugar para clientes.</p>
      )}
    </div>
  );
}
