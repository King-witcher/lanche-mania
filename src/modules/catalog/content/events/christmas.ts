import type { EventCollection } from "../../types";
import { doorArt } from "../doors";

/**
 * From level 7 on, once the lessons and the first expansion are behind: before that, decor would take the coins of what
 * the player is learning. The scores are the ones of the event, a little above
 * a permanent piece of the same price: after it, `decorAfter`, or `DECOR_AFTER_EVENT`.
 */
export const CHRISTMAS: EventCollection = {
  key: "natal",
  name: "Coleção de Natal",
  label: "Natal",
  icon: "gm-icon-christmas",
  description: "Vermelho, verde-pinheiro e dourado, para passar as festas na lanchonete.",
  startsAt: "2026-12-23T04:00-03:00",
  // The end of January 6th, when the trees come down: the player's day turns at 4 am.
  endsAt: "2027-01-07T04:00-03:00",
  // The showiest ones; the sleigh is also paid in Diamonds.
  decorAfter: { treno_papai_noel: 3, poltrona_papai_noel: 2, porta_natal: 2 },
  furniture: [
    {
      key: "pilha_presentes",
      name: "Pilha de presentes",
      kind: "decor",
      line: null,
      unlockLevel: 7,
      price: { currency: "coins", amount: 2_000 },
      size: { width: 1, depth: 1 },
      decorScore: 6,
      visual: { color: 0xc8403a, height: 33, sprite: { front: "/sprites/furniture/pilha_presentes.png" } },
    },
    {
      key: "arvore_natal",
      name: "Árvore de Natal",
      kind: "decor",
      line: null,
      unlockLevel: 8,
      price: { currency: "coins", amount: 6_000 },
      size: { width: 1, depth: 1 },
      decorScore: 10,
      visual: { color: 0x2f7a4d, height: 73, sprite: { front: "/sprites/furniture/arvore_natal.png" } },
    },
    {
      key: "guirlanda_natal",
      name: "Guirlanda",
      kind: "wall_decor",
      line: null,
      unlockLevel: 9,
      price: { currency: "coins", amount: 3_000 },
      size: { width: 1, depth: 1 },
      decorScore: 2,
      visual: { color: 0x2f7a4d, height: 84, sprite: { front: "/sprites/wall/guirlanda_natal.png" } },
    },
    {
      key: "meias_natal",
      name: "Meias penduradas",
      kind: "wall_decor",
      line: null,
      unlockLevel: 10,
      price: { currency: "coins", amount: 5_000 },
      size: { width: 2, depth: 1 },
      decorScore: 4,
      visual: { color: 0xc8403a, height: 86, sprite: { front: "/sprites/wall/meias_natal.png" } },
    },
    {
      key: "treno_papai_noel",
      name: "Trenó do Papai Noel",
      kind: "decor",
      line: null,
      unlockLevel: 11,
      price: { currency: "premium", amount: 8 },
      size: { width: 2, depth: 1 },
      decorScore: 16,
      visual: { color: 0xc8403a, height: 45, sprite: { front: "/sprites/furniture/treno_papai_noel.png" } },
    },
    {
      key: "pisca_pisca",
      name: "Pisca-pisca",
      kind: "wall_decor",
      line: null,
      unlockLevel: 12,
      price: { currency: "coins", amount: 2_500 },
      size: { width: 2, depth: 1 },
      decorScore: 2,
      stacks: true,
      visual: {
        color: 0xf2b632,
        height: 92,
        sprite: {
          front: "/sprites/wall/pisca_pisca.png",
          blink: ["/sprites/wall/pisca_pisca_1.png", "/sprites/wall/pisca_pisca_2.png"],
        },
      },
    },
    {
      key: "poltrona_papai_noel",
      name: "Poltrona do Papai Noel",
      kind: "decor",
      line: null,
      unlockLevel: 14,
      price: { currency: "coins", amount: 15_000 },
      size: { width: 1, depth: 1 },
      decorScore: 12,
      visual: { color: 0xc8403a, height: 36, sprite: { front: "/sprites/furniture/poltrona_papai_noel.png" } },
    },
  ],
  surfaces: [
    {
      key: "porta_natal",
      name: "Porta com guirlanda",
      kind: "door",
      line: null,
      unlockLevel: 15,
      price: { currency: "coins", amount: 25_000 },
      decorScore: 12,
      visual: { color: 0x2f7a4d, frame: 0xc8403a, edge: 0x225c39, mat: 0xc8403a, sprite: doorArt("porta_natal") },
    },
  ],
};
