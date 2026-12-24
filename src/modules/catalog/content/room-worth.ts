/** What a customer pays in a room this pretty and comfortable (GDD §6): always whole coins and whole XP. */
const inRoom = (amount: number, roomFactor: number) => Math.round(amount * roomFactor);

/** The same dish, or sale of it, as the customers of this room value it. The base numbers are those of the catalog. */
export function worthInRoom<T extends { pricePerServing: number; xpPerServing: number }>(dish: T, roomFactor: number): T {
  return {
    ...dish,
    pricePerServing: inRoom(dish.pricePerServing, roomFactor),
    xpPerServing: inRoom(dish.xpPerServing, roomFactor),
  };
}
