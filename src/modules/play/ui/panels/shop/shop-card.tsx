import type { ReactNode } from "react";
import type { Price } from "@/modules/catalog";
import { cx, ui } from "../../theme";
import { BoardCard } from "./board-card";
import { BuyButton } from "../../kit/buy-button";
import type { DecorGain } from "./decor-gain";
import { DecorValue } from "./decor-value";

type ShopCardProps = {
  name: string;
  gain: DecorGain;
  /** What it does besides looking good. */
  benefit?: ReactNode;
  /** What only shows on the tooltip. */
  details: ReactNode;
  art: ReactNode;
  /** To choose its color. */
  colors?: ReactNode;
  price: Price;
  unlockLevel: number;
  playerLevel: number;
  affordable: boolean;
  /** Verb for screen readers; it replaces the price on the button when the item is already owned. */
  actionLabel: string;
  owned?: boolean;
  inUse?: boolean;
  /** The room takes no more of these. The details say what to do. */
  roomFull?: boolean;
  disabled?: boolean;
  /** The current mission asks for it. */
  wanted?: boolean;
  /** Shows it in the room before buying. What is locked, owned or in use has no button for it. */
  onTryOn?: () => void;
  onAction: () => void;
};

/** One item of the shop board: big art, name and the button that carries the price. */
export function ShopCard({
  name,
  gain,
  benefit,
  details,
  art,
  colors,
  price,
  unlockLevel,
  playerLevel,
  affordable,
  actionLabel,
  owned,
  inUse,
  roomFull,
  disabled,
  wanted,
  onTryOn,
  onAction,
}: ShopCardProps) {
  // What was bought before its level went up can still be used.
  const locked = !owned && unlockLevel > playerLevel;
  const missionTag = wanted && !locked;
  return (
    <BoardCard name={name} details={details} wanted={missionTag}>
      {missionTag && <MissionTag className="absolute top-2 left-2" />}
      {!missionTag && !owned && isNewAt(playerLevel, unlockLevel) && <NewTag className="absolute top-2 left-2" />}
      <div className={cx("grid h-24 place-items-center", locked && "opacity-80 grayscale")}>{art}</div>
      {colors && <div className="mt-1.5">{colors}</div>}
      <CardText name={name} gain={gain} benefit={benefit} />
      <div className="mt-auto flex min-h-10 w-full flex-col items-center justify-center gap-1.5">
        {locked ? (
          <span className="gm-title text-sm text-[#4a2e1b]/80">Libera no nível {unlockLevel}</span>
        ) : roomFull ? (
          <span className="gm-title text-sm text-[#c2403c]">Sala cheia</span>
        ) : inUse ? (
          <span className="gm-title text-[#1f7a55]">Em uso</span>
        ) : owned ? (
          <button
            type="button"
            disabled={disabled}
            onClick={onAction}
            aria-label={`${actionLabel} ${name}`}
            className={cx(ui.button, ui.mint, "w-full max-w-36")}
          >
            {actionLabel}
          </button>
        ) : (
          <>
            {onTryOn && (
              <button type="button" onClick={onTryOn} aria-label={`Ver ${name} na sala`} className={cx(ui.button, "px-2.5 py-0.5 text-sm")}>
                Ver na sala
              </button>
            )}
            <BuyButton price={price} affordable={affordable} disabled={disabled} label={`${actionLabel} ${name}`} onBuy={onAction} />
          </>
        )}
      </div>
    </BoardCard>
  );
}

type CardTextProps = Pick<ShopCardProps, "name" | "gain" | "benefit">;

/** What a card says under the picture. */
export function CardText({ name, gain, benefit }: CardTextProps) {
  return (
    <div className="my-2 flex flex-col items-center gap-0.5">
      <p className="gm-title leading-tight">{name}</p>
      <DecorValue gain={gain} />
      {benefit}
    </div>
  );
}

export function MissionTag({ className }: { className?: string }) {
  return <span className={cx("gm-tag", className)}>Missão</span>;
}

/** Unlocked by the level the player is at, so it stands out until the next one. */
export const isNewAt = (playerLevel: number, unlockLevel: number) => unlockLevel === playerLevel && unlockLevel > 1;

export function NewTag({ className }: { className?: string }) {
  return <span className={cx("gm-tag gm-tag-new", className)}>Novo</span>;
}

/** `roomy`: for cards with more to say than a piece of furniture. */
export function ShopGrid({ roomy = false, children }: { roomy?: boolean; children: ReactNode }) {
  return <ul className={cx("grid grid-cols-2 gap-2.5 md:grid-cols-3", !roomy && "lg:grid-cols-4")}>{children}</ul>;
}
