"use client";

import { decorGroupOf } from "@/modules/cafe/client";
import type { Furniture } from "@/modules/catalog";
import { DECOR_NOUNS } from "../decor-nouns";
import { BuyButton } from "../panels/shop/buy-button";

type BuyAnotherProps = {
  piece: Furniture;
  affordable: boolean;
  /** Why the room takes no more of these; null while it does. */
  roomFull: string | null;
  onBuy: () => void;
};

/** One more click for each copy: quick for whoever is filling a table, and nobody buys one without meaning to. */
export function BuyAnother({ piece, affordable, roomFull, onBuy }: BuyAnotherProps) {
  if (roomFull) return <p className="max-w-72 text-sm leading-tight font-bold text-[#c2403c]">{roomFull}</p>;
  const verb = DECOR_NOUNS[decorGroupOf(piece.kind)].article === "as" ? "Comprar outra" : "Comprar outro";
  return (
    <BuyButton price={piece.price} affordable={affordable} label={`${verb}: ${piece.name}`} className="w-auto!" onBuy={onBuy}>
      {verb}
    </BuyButton>
  );
}
