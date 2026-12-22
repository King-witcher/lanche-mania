import type { ReactNode } from "react";
import type { Price } from "@/modules/catalog";
import { PriceTag } from "../../hud/currency";
import { cx, ui } from "../../theme";

type ShopRowProps = {
  name: string;
  detail?: string;
  swatch: ReactNode;
  price: Price;
  unlockLevel: number;
  playerLevel: number;
  affordable: boolean;
  actionLabel: string;
  /** Overrides the action button (e.g. "Em uso"). */
  status?: string;
  disabled?: boolean;
  onAction: () => void;
};

/** One purchasable line: swatch, name, price and a single action. */
export function ShopRow(props: ShopRowProps) {
  const locked = props.unlockLevel > props.playerLevel;
  const blocked = locked || !props.affordable || props.disabled;
  return (
    <li className={cx("flex items-center gap-3 py-2.5", locked && "opacity-55")}>
      {props.swatch}
      <div className="min-w-0 flex-1">
        <p className="truncate font-semibold">{props.name}</p>
        <p className="text-xs text-[#4a2e1b]/70">
          {locked ? `Libera no nível ${props.unlockLevel}` : <PriceTag {...props.price} />}
          {props.detail && !locked && <span> · {props.detail}</span>}
        </p>
      </div>
      {props.status ? (
        <span className="rounded-lg bg-[#bfe8d6] px-2 py-1 text-xs font-bold text-[#1f4d3d]">{props.status}</span>
      ) : (
        <button type="button" disabled={blocked} onClick={props.onAction} className={cx(ui.button, ui.primary)}>
          {props.actionLabel}
        </button>
      )}
    </li>
  );
}
