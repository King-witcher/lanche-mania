import type { ReactNode } from "react";
import type { Price } from "@/modules/catalog";
import { PriceTag } from "../../hud/currency";
import { cx, ui } from "../../theme";

type ShopCardProps = {
  name: string;
  /** Style line it belongs to. */
  line: string;
  detail?: string;
  /** Of the line the player's room has the most of. */
  matches?: boolean;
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
  /** The current mission asks for it. */
  wanted?: boolean;
  onAction: () => void;
};

/** One item of the shop board: big art, name and a single button that carries the price. */
export function ShopCard({ name, line, detail, matches, art, price, unlockLevel, playerLevel, affordable, actionLabel, owned, inUse, disabled, wanted, onAction }: ShopCardProps) {
  // What was bought before its level went up can still be used.
  const locked = !owned && unlockLevel > playerLevel;
  const missionTag = wanted && !locked;
  return (
    <li className={cx("gm-board-card relative flex flex-col items-center p-3 text-center", wanted && !locked && "border-[#f8c945]!")}>
      {missionTag && <MissionTag className="absolute top-2 left-2" />}
      {!missionTag && !owned && isNewAt(playerLevel, unlockLevel) && <NewTag className="absolute top-2 left-2" />}
      <div className={cx("grid h-24 place-items-center", locked && "opacity-80 grayscale")}>{art}</div>
      <p className="gm-title mt-2 leading-tight">{name}</p>
      <p className="text-xs text-[#f8c945]/90">{line}</p>
      <p className="mb-2 min-h-4 text-xs text-[#fff6e3]/75">
        {detail}
        {matches && <span className="block font-bold text-[#a9dfc6]">Combina com a sua sala</span>}
      </p>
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

export function MissionTag({ className }: { className?: string }) {
  return (
    <span className={cx("gm-title rounded-full bg-[#f8c945] px-2 text-xs leading-5 text-[#3b2414]", className)}>Missão</span>
  );
}

/** Unlocked by the level the player is at, so it stands out until the next one. */
export const isNewAt = (playerLevel: number, unlockLevel: number) => unlockLevel === playerLevel && unlockLevel > 1;

export function NewTag({ className }: { className?: string }) {
  return <span className={cx("gm-title rounded-full bg-[#fff6e3] px-2 text-xs leading-5 text-[#3b2414]", className)}>Novo</span>;
}

export function ShopGrid({ children }: { children: ReactNode }) {
  return <ul className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">{children}</ul>;
}
