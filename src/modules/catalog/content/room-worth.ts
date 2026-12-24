/** What a customer pays in a room this pretty (GDD §6): always whole coins and whole XP. */
const inRoom = (amount: number, decorFactor: number) => Math.round(amount * decorFactor);

/** The same dish, or sale of it, as the customers of this room value it. The base numbers are those of the catalog. */
export function worthInRoom<T extends { pricePerServing: number; xpPerServing: number }>(dish: T, decorFactor: number): T {
  return {
    ...dish,
    pricePerServing: inRoom(dish.pricePerServing, decorFactor),
    xpPerServing: inRoom(dish.xpPerServing, decorFactor),
  };
}
