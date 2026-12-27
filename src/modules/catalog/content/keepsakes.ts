import type { Keepsake } from "../types";

/**
 * Keepsakes: decor that only exists as a present from a neighbor (GDD §12). Nobody buys one for
 * themselves nor gets coins back for it, so a gift never moves value between accounts, and
 * having one means that a friend remembered you.
 *
 * `unlockLevel` and `price` are for whoever gives it; anybody may receive any of them. They
 * decorate like any other decor, whatever they cost, and stay out of collections, sets and events,
 * which would turn a present into an advantage (docs/decisions/vizinhos.md, 2026-12-27).
 *
 * Choosing a new one: would anybody buy it to furnish a café? Then it belongs in the shop. Only a
 * few are romantic (now the roses and the chocolates, the ones with hearts): most go to a brother or a friend.
 */
export const KEEPSAKES: readonly Keepsake[] = [
  {
    key: "porta_retratos",
    name: "Porta-retratos",
    kind: "decor",
    line: null,
    unlockLevel: 5,
    price: { currency: "coins", amount: 1_500 },
    wrapping: "plain",
    size: { width: 1, depth: 1 },
    visual: { color: 0xd9a45b, height: 46, sprite: { front: "/sprites/furniture/porta_retratos.webp" } },
  },
  {
    key: "pinguim_de_geladeira",
    name: "Pinguim de geladeira",
    kind: "decor",
    line: null,
    unlockLevel: 5,
    price: { currency: "coins", amount: 2_000 },
    wrapping: "plain",
    size: { width: 1, depth: 1 },
    visual: { color: 0x35323c, height: 42, sprite: { front: "/sprites/furniture/pinguim_de_geladeira.webp" } },
  },
  {
    key: "buque_na_lata",
    name: "Buquê na lata de leite",
    kind: "decor",
    line: null,
    unlockLevel: 6,
    price: { currency: "coins", amount: 4_000 },
    wrapping: "plain",
    size: { width: 1, depth: 1 },
    visual: { color: 0xf0c24b, height: 39, sprite: { front: "/sprites/furniture/buque_na_lata.webp" } },
  },
  {
    key: "rosas_vermelhas",
    name: "Rosas vermelhas",
    kind: "decor",
    line: null,
    unlockLevel: 8,
    price: { currency: "coins", amount: 10_000 },
    wrapping: "plain",
    size: { width: 1, depth: 1 },
    visual: { color: 0xc8302f, height: 33, sprite: { front: "/sprites/furniture/rosas_vermelhas.webp" } },
  },
  {
    key: "globo_de_neve",
    name: "Globo de neve",
    kind: "decor",
    line: null,
    unlockLevel: 17,
    price: { currency: "coins", amount: 25_000 },
    wrapping: "plain",
    size: { width: 1, depth: 1 },
    visual: { color: 0x9fd3e8, height: 42, sprite: { front: "/sprites/furniture/globo_de_neve.webp" } },
  },
  {
    key: "capivara_de_boia",
    name: "Capivara de boia",
    kind: "decor",
    line: null,
    unlockLevel: 23,
    price: { currency: "coins", amount: 60_000 },
    wrapping: "plain",
    size: { width: 1, depth: 1 },
    visual: { color: 0x9a5f38, height: 44, sprite: { front: "/sprites/furniture/capivara_de_boia.webp" } },
  },
  {
    key: "caixa_de_bombons",
    name: "Caixa de bombons",
    kind: "decor",
    line: null,
    unlockLevel: 30,
    price: { currency: "coins", amount: 150_000 },
    wrapping: "golden",
    size: { width: 1, depth: 1 },
    visual: { color: 0xb3202c, height: 51, sprite: { front: "/sprites/furniture/caixa_de_bombons.webp" } },
  },
  {
    key: "barco_na_garrafa",
    name: "Barco na garrafa",
    kind: "decor",
    line: null,
    unlockLevel: 37,
    price: { currency: "coins", amount: 300_000 },
    wrapping: "golden",
    size: { width: 1, depth: 1 },
    visual: { color: 0x8fc3e6, height: 28, sprite: { front: "/sprites/furniture/barco_na_garrafa.webp" } },
  },
  {
    key: "caixinha_de_musica",
    name: "Caixinha de música",
    kind: "decor",
    line: null,
    unlockLevel: 45,
    price: { currency: "coins", amount: 600_000 },
    wrapping: "golden",
    size: { width: 1, depth: 1 },
    visual: { color: 0xe3a3ad, height: 44, sprite: { front: "/sprites/furniture/caixinha_de_musica.webp" } },
  },
  {
    key: "urso_gigante",
    name: "Urso gigante",
    kind: "decor",
    line: null,
    unlockLevel: 54,
    price: { currency: "coins", amount: 1_000_000 },
    wrapping: "golden",
    size: { width: 2, depth: 2 },
    visual: { color: 0xc98039, height: 70, sprite: { front: "/sprites/furniture/urso_gigante.webp" } },
  },
];
