import type { ReactNode } from "react";
import type { Price } from "@/modules/catalog";
import { PriceTags } from "../../hud/currency";
import { cx, ui } from "../../theme";

type BuyButtonProps = {
  /** A list when it takes more than one currency. */
  price: Price | readonly Price[];
  affordable: boolean;
  disabled?: boolean;
  /** For screen readers: what it buys. */
  label: string;
  className?: string;
  /** Before the price, when the price alone does not say what happens. */
  children?: ReactNode;
  onBuy: () => void;
};

/** The button of everything on sale: it carries the price, in red when the player cannot pay it. */
export function BuyButton({ price, affordable, disabled, label, className = "max-w-36", children, onBuy }: BuyButtonProps) {
  return (
    <button
      type="button"
      disabled={!affordable || disabled}
      onClick={onBuy}
      aria-label={affordable ? label : `${label}: saldo insuficiente`}
      title={affordable ? undefined : "Saldo insuficiente"}
      className={cx(ui.button, affordable ? ui.gold : "gm-btn-short", "w-full", className)}
    >
      {children}
      <PriceTags prices={[price].flat()} />
    </button>
  );
}
