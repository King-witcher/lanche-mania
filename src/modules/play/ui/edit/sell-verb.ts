import { isKeepsake } from "@/modules/catalog";

/** A present is worth no coins: it can only be thrown away. */
export const sellVerb = (furnitureKey: string): string => (isKeepsake(furnitureKey) ? "Jogar fora" : "Vender");
