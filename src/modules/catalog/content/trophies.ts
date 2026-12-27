import type { Furniture } from "../types";

/**
 * Trophies: the rarest pieces, with a golden outline (GDD §8). The game gives them to very few cafés:
 * no shop sells one, no neighbor can give one, and one never leaves for good, not even by accident.
 *
 * How it arrives is another matter: today, as a present signed by the game (`social.gifts`). Whatever is
 * personal about it (who gets it, its name, the note) is only in the database, never here: this file is public.
 *
 * `price` is what it is worth in the shop: nothing. The game draws the outline (play/ui/scene/trophy-rim.ts): the art comes without it.
 */
export const TROPHIES: readonly Furniture[] = [
  {
    key: "dois_gatos",
    name: "Dois gatos",
    kind: "decor",
    line: null,
    unlockLevel: 1,
    price: { currency: "coins", amount: 0 },
    size: { width: 1, depth: 1 },
    visual: { color: 0xe25a55, height: 41, sprite: { front: "/sprites/furniture/dois_gatos.webp" } },
  },
];
