/**
 * The same dish, or sale of it, with what the customers of a café this popular
 * leave on top (GDD §6): always whole coins and whole XP. The base numbers are
 * those of the catalog.
 */
export function withTip<T extends { pricePerServing: number; xpPerServing: number }>(dish: T, tipFactor: number): T {
  return {
    ...dish,
    pricePerServing: Math.round(dish.pricePerServing * tipFactor),
    xpPerServing: Math.round(dish.xpPerServing * tipFactor),
  };
}
