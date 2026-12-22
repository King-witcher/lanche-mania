import type { ReactNode } from "react";
import type { Price } from "@/modules/catalog";
import { PriceTag } from "../../hud/currency";
import { cx, ui } from "../../theme";

type ShopCardProps = {
  name: string;
  detail?: string;
  art: ReactNode;
  price: Price;
  unlockLevel: number;
  playerLevel: number;
  affordable: boolean;
  /** Verb for screen readers; it replaces the price on the button when the item is already owned. */
  actionLabel: string;
  owned?: boolean;
  inUse?: boolean;
  disabled?: boolean;
  onAction: () => void;
};

/** One item of the shop board: big art, name and a single button that carries the price. */
export function ShopCard({ name, detail, art, price, unlockLevel, playerLevel, affordable, actionLabel, owned, inUse, disabled, onAction }: ShopCardProps) {
  const locked = unlockLevel > playerLevel;
  return (
    <li className="gm-board-card flex flex-col items-center p-3 text-center">
      <div className={cx("grid h-24 place-items-center", locked && "opacity-80 grayscale")}>{art}</div>
      <p className="gm-title mt-2 leading-tight">{name}</p>
      <p className="mb-2 min-h-4 text-xs text-[#fff6e3]/75">{detail}</p>
      <div className="mt-auto flex h-10 w-full items-center justify-center">
        {locked ? (
          <span className="gm-title text-sm text-[#fff6e3]/80">Libera no nível {unlockLevel}</span>
        ) : inUse ? (
          <span className="gm-title text-[#a9dfc6]">Em uso</span>
        ) : (
          <button
            type="button"
            disabled={!affordable || disabled}
            onClick={onAction}
            aria-label={`${actionLabel} ${name}`}
            title={affordable ? undefined : "Saldo insuficiente"}
            className={cx(ui.button, owned ? ui.mint : ui.gold, "w-full max-w-36")}
          >
            {owned ? actionLabel : <PriceTag {...price} />}
          </button>
        )}
      </div>
    </li>
  );
}

export function ShopGrid({ children }: { children: ReactNode }) {
  return <ul className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">{children}</ul>;
}
