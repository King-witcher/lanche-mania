"use client";

import Image from "next/image";
import { findRecipe, hostServingXp, visitorServingXp } from "@/modules/catalog";
import type { CounterView } from "@/modules/kitchen/client";
import { servingsText } from "../../domain/servings";
import type { VisitSnapshot } from "../../application/contracts/visit-snapshot";
import { useNowValue } from "../clock/use-clock";
import { PriceTag } from "../kit/currency";
import { PanelShell } from "../kit/panel-shell";
import { cx, ui } from "../theme";
import { blockText, menuOf, type OrderBlock, orderBlock } from "./order-limit";

type MenuDialogProps = {
  snapshot: VisitSnapshot;
  pending: boolean;
  /** One serving from that counter. */
  onOrder: (counterId: string) => void;
  onClose: () => void;
};

/** The menu at the table: a card for every dish on the neighbor's counters. Clicking on one orders it, one serving at a time. */
export function MenuDialog({ snapshot, pending, onOrder, onClose }: MenuDialogProps) {
  const { host, visitor, allowance, kitchen } = snapshot;
  const dishes = menuOf(kitchen.counters).map((counter) => ({ counter, block: orderBlock(counter, snapshot) }));
  // The same for every dish: said once, over the cards.
  const isFull = dishes.some(({ block }) => block === "appetite");

  return (
    <PanelShell title="Cardápio" onClose={onClose}>
      {dishes.length === 0 ? (
        <p className="gm-note p-3 text-sm">Os balcões estão vazios. Volte quando {host.displayName} servir um prato.</p>
      ) : (
        <>
          {isFull ? (
            <FullNote snapshot={snapshot} />
          ) : (
            <p className="flex flex-wrap items-center justify-center gap-x-1.5 text-sm font-semibold">
              <span aria-hidden className="gm-icon gm-icon-appetite size-6" />
              Apetite: {allowance.appetiteLeft} de {allowance.appetiteMax} · cada prato dá +{visitorServingXp(visitor.level)} XP para você e +{hostServingXp(host.level)} para {host.displayName}
            </p>
          )}
          <ul className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3">
            {dishes.map(({ counter, block }) => (
              <li key={counter.id} className="flex">
                <DishCard counter={counter} block={block} pending={pending} onOrder={() => onOrder(counter.id)} />
              </li>
            ))}
          </ul>
        </>
      )}
    </PanelShell>
  );
}

const FullNote = ({ snapshot }: { snapshot: VisitSnapshot }) => (
  <p className="gm-note p-3 text-sm">{useNowValue((nowMs) => blockText("appetite", snapshot, nowMs))}</p>
);

type DishCardProps = { counter: CounterView; block: OrderBlock; pending: boolean; onOrder: () => void };

function DishCard({ counter, block, pending, onOrder }: DishCardProps) {
  const dish = findRecipe(counter.recipeKey ?? "");
  if (!dish) return null;
  return (
    <button
      type="button"
      aria-disabled={block !== null || pending}
      onClick={block || pending ? undefined : onOrder}
      className="gm-board-card gm-recipe-card flex w-full flex-col items-center p-2 text-center"
    >
      <span className={cx("flex w-full flex-1 flex-col items-center", block && "opacity-60 grayscale")}>
        {dish.visual.sprite && (
          <Image src={dish.visual.sprite} alt="" width={96} height={96} unoptimized className="gm-recipe-art size-20 object-contain sm:size-24" />
        )}
        <span className="gm-title mt-1 flex-1 leading-tight">{dish.name}</span>
        <span className={cx("text-xs", ui.muted)}>{block === "empty" ? "Acabando: deixe para os clientes" : servingsText(counter.servings)}</span>
      </span>
      <span className="gm-recipe-cost mt-2 h-10" data-short={block === "coins" || undefined}>
        <PriceTag currency="coins" amount={counter.pricePerServing} />
        {block === "coins" && <span className="sr-only">Moedas insuficientes</span>}
      </span>
    </button>
  );
}
