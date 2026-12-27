import type { DoorStyle } from "../types";

export const doorArt = (key: string) => ({ leaf: `/sprites/door/${key}_folha.webp`, frame: `/sprites/door/${key}_batente.webp` });

/**
 * One door per café, the first thing the customers see. Bought once, so they
 * may cost more than the furniture of the same level, and only start at level 5.
 */
export const DOORS: readonly DoorStyle[] = [
  {
    key: "porta_simples",
    name: "Porta simples",
    kind: "door",
    line: "caseira",
    unlockLevel: 1,
    price: { currency: "coins", amount: 0 },
    visual: { color: 0xc48a4c, frame: 0x8f5f33, edge: 0x9a6636, mat: 0xb08d5e, sprite: doorArt("porta_simples") },
  },
  {
    key: "porta_fazenda",
    name: "Porta de fazenda",
    kind: "door",
    line: "caseira",
    unlockLevel: 5,
    price: { currency: "coins", amount: 9_000 },
    visual: { color: 0x9db58a, frame: 0xa8713f, edge: 0x7c9469, mat: 0x7f9a6b, sprite: doorArt("porta_fazenda") },
  },
  {
    key: "porta_vermelha",
    name: "Porta vermelha com latão",
    kind: "door",
    line: "bistro",
    unlockLevel: 13,
    price: { currency: "coins", amount: 25_000 },
    visual: { color: 0xcc4f32, frame: 0x7a4524, edge: 0x8f3a24, mat: 0x4f8f7a, sprite: doorArt("porta_vermelha") },
  },
  {
    key: "porta_retro",
    name: "Porta retrô",
    kind: "door",
    line: "retro",
    unlockLevel: 17,
    price: { currency: "coins", amount: 50_000 },
    visual: { color: 0x5cc4b8, frame: 0x8d99a3, edge: 0x3d938a, mat: 0xd9604c, sprite: doorArt("porta_retro") },
  },
  {
    key: "porta_industrial",
    name: "Porta de ferro e vidro",
    kind: "door",
    line: "industrial",
    unlockLevel: 20,
    price: { currency: "coins", amount: 80_000 },
    visual: { color: 0x3a3f45, frame: 0x2b2f34, edge: 0x24282c, mat: 0x8a5a36, sprite: doorArt("porta_industrial") },
  },
  {
    key: "porta_vitral",
    name: "Porta de vitral",
    kind: "door",
    line: "bistro",
    unlockLevel: 16,
    price: { currency: "coins", amount: 100_000 },
    visual: { color: 0x6b4128, frame: 0x4a2b19, edge: 0x4a2b19, mat: 0x9b3b3b, sprite: doorArt("porta_vitral") },
  },
  {
    key: "porta_indiana",
    name: "Porta de teca com latão",
    kind: "door",
    line: "indiana",
    unlockLevel: 24,
    price: { currency: "coins", amount: 60_000 },
    visual: { color: 0x7a3f22, frame: 0x5a2a1e, edge: 0x4a2015, mat: 0xb8433a, sprite: doorArt("porta_indiana") },
  },
  {
    key: "porta_entalhada",
    name: "Porta entalhada",
    kind: "door",
    line: "classica",
    unlockLevel: 27,
    price: { currency: "coins", amount: 175_000 },
    visual: { color: 0x8a3d28, frame: 0x6b2c1c, edge: 0x5a2417, mat: 0x4f7a4a, sprite: doorArt("porta_entalhada") },
  },
  {
    key: "porta_dourada",
    name: "Porta de gala",
    kind: "door",
    line: "gala",
    unlockLevel: 22,
    price: { currency: "premium", amount: 20 },
    visual: { color: 0x27365f, frame: 0x1b2747, edge: 0xb98a2c, mat: 0x27365f, sprite: doorArt("porta_dourada") },
  },
  {
    key: "porta_jardim",
    name: "Porta de estufa",
    kind: "door",
    line: "jardim",
    unlockLevel: 30,
    price: { currency: "coins", amount: 225_000 },
    visual: { color: 0xf3f1ea, frame: 0xe4e6de, edge: 0xc3cbc6, mat: 0x7fae72, sprite: doorArt("porta_jardim") },
  },
  {
    key: "porta_palacio",
    name: "Porta de palácio",
    kind: "door",
    line: "classica",
    unlockLevel: 42,
    price: { currency: "coins", amount: 550_000 },
    visual: { color: 0x6f3421, frame: 0x4a1f16, edge: 0xb98a2c, mat: 0x8e1730, sprite: doorArt("porta_palacio") },
  },
];
