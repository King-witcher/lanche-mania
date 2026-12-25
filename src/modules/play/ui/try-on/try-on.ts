import { type CafeView, type PlacedItemView, surfacePriceFor } from "@/modules/cafe/client";
import { findFurniture, findSurface, type Furniture, type Price, type Surface, swapsOf } from "@/modules/catalog";
import { formatCoins } from "@/modules/economy/client";
import type { GameSnapshot } from "../../application/snapshot";
import type { SwapInput } from "../action-input";
import { currencyName } from "../hud/currency";
import { withDecor } from "../interaction/layout-ops";
import { canAfford, missingText } from "../panels/shop/afford";

/** Something new the player may see in their own room before paying for it: another model in place of some pieces, or a floor, wall or door. */
export type TryOn = { kind: "swap"; swap: SwapInput } | { kind: "surface"; surfaceKey: string };

/** The café as it would look, only on this screen. */
export function withTryOn(cafe: CafeView, tryOn: TryOn, nowMs: number): CafeView {
  const change = tryOn.kind === "swap" ? swappedItems(cafe, tryOn.swap) : surfaceInUse(tryOn.surfaceKey);
  return withDecor({ ...cafe, ...change }, nowMs);
}

function swappedItems({ items }: CafeView, { itemId, fromKey, toKey, quantity }: SwapInput): Pick<CafeView, "items"> {
  const isSwapped = ({ id, furnitureKey }: PlacedItemView) => furnitureKey === fromKey && (quantity > 1 || id === itemId);
  return { items: items.map((item) => (isSwapped(item) ? { ...item, furnitureKey: toKey } : item)) };
}

function surfaceInUse(surfaceKey: string): Partial<Pick<CafeView, "floorKey" | "wallKey" | "doorKey">> {
  const surface = findSurface(surfaceKey);
  return surface ? { [`${surface.kind}Key`]: surface.key } : {};
}

/** What it takes to have it for real. */
export type Deal = {
  /** With its color, when there is more than one. */
  name: string;
  /** What the button does; the price comes after it. */
  verb: "Comprar" | "Trocar" | "Trocar e receber";
  /** For all the pieces together. Never below 0: the verb tells who pays. */
  price: Price;
  /** Points of decoration the room gets, or loses. */
  decor: number;
  /** The whole button in words, for who does not see it. */
  label: string;
  /** What the player still misses; null when they can have it now. */
  problem: string | null;
};

export function dealOf(tryOn: TryOn, { cafe, wallet, progress, serverNow }: Pick<GameSnapshot, "cafe" | "wallet" | "progress" | "serverNow">): Deal | null {
  const asked = tryOn.kind === "swap" ? swapAsked(tryOn.swap) : surfaceAsked(tryOn.surfaceKey, cafe, progress.level);
  if (!asked) return null;
  const { piece, price } = asked;
  const { currency } = price;
  const amount = Math.abs(price.amount);
  const name = nameWithColor(piece);
  const verb = tryOn.kind === "surface" ? "Comprar" : price.amount < 0 ? "Trocar e receber" : "Trocar";
  return {
    name,
    verb,
    price: { currency, amount },
    decor: withTryOn(cafe, tryOn, serverNow).decor.points - withDecor(cafe, serverNow).decor.points,
    label: `${verb}: ${name}, ${formatCoins(amount)} ${currencyName(currency, amount)}`,
    problem: canAfford(wallet, price) ? null : missingText(wallet, [price]),
  };
}

/** "Cadeira estofada (azul)", but only "Cadeira de madeira" for the one in plain wood. */
function nameWithColor({ name, color }: Furniture | Surface): string {
  const colorName = color?.name.toLowerCase();
  return colorName && !name.toLowerCase().includes(colorName) ? `${name} (${colorName})` : name;
}

type Asked = { piece: Furniture | Surface; price: Price } | null;

function swapAsked({ fromKey, toKey, quantity }: SwapInput): Asked {
  const from = findFurniture(fromKey);
  const swap = from && swapsOf(from).find(({ to }) => to.key === toKey);
  return swap ? { piece: swap.to, price: { ...swap.price, amount: swap.price.amount * quantity } } : null;
}

function surfaceAsked(surfaceKey: string, { ownedSurfaceKeys }: CafeView, playerLevel: number): Asked {
  const surface = findSurface(surfaceKey);
  return surface ? { piece: surface, price: surfacePriceFor(surface, ownedSurfaceKeys, playerLevel) } : null;
}
