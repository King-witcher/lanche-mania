import { findSupply, type Potion, type Price } from "@/modules/catalog";
import { DomainError, ensure } from "@/shared/kernel";

/** What is in the pantry, by supply key: servings it still covers for a seasoning, units for a potion. */
export type Pantry = Readonly<Record<string, number>>;

export const quantityOf = (pantry: Pantry, supplyKey: string): number => pantry[supplyKey] ?? 0;

/** Buying before the last one is over adds to it: nothing is wasted. */
export function stockUp(pantry: Pantry, supplyKey: string, count: number, playerLevel: number): { pantry: Pantry; price: Price } {
  const supply = findSupply(supplyKey);
  if (!supply) throw new DomainError("kitchen.unknown_supply", undefined, { supplyKey });
  ensure(Number.isInteger(count) && count > 0, "kitchen.invalid_quantity", { count });
  ensure(playerLevel >= supply.unlockLevel, "kitchen.supply_locked", { supplyKey, unlockLevel: supply.unlockLevel });

  const perUnit = supply.kind === "seasoning" ? supply.servings : 1;
  return {
    pantry: { ...pantry, [supplyKey]: quantityOf(pantry, supplyKey) + count * perUnit },
    price: { ...supply.price, amount: supply.price.amount * count },
  };
}

export const takeOut = (pantry: Pantry, supplyKey: string, count: number): Pantry => ({
  ...pantry,
  [supplyKey]: quantityOf(pantry, supplyKey) - count,
});

export function takePotion(pantry: Pantry, potionKey: string): { pantry: Pantry; potion: Potion } {
  const potion = findSupply(potionKey);
  if (potion?.kind !== "potion") throw new DomainError("kitchen.unknown_supply", undefined, { supplyKey: potionKey });
  ensure(quantityOf(pantry, potionKey) > 0, "kitchen.out_of_potions", { potionKey });
  return { pantry: takeOut(pantry, potionKey, 1), potion };
}
