import type { DoorStyle } from "../types";

const art = (key: string) => ({ leaf: `/sprites/door/${key}_folha.png`, frame: `/sprites/door/${key}_batente.png` });

/**
 * One door per café, so its decorScore is worth a whole corner of decor
 * without taking any floor: that is why doors cost more than furniture with
 * the same score and only start at level 5.
 */
export const DOORS: readonly DoorStyle[] = [
  {
    key: "porta_simples",
    name: "Porta simples",
    kind: "door",
    unlockLevel: 1,
    price: { currency: "coins", amount: 0 },
    decorScore: 0,
    visual: { color: 0xc48a4c, frame: 0x8f5f33, edge: 0x9a6636, mat: 0xb08d5e, sprite: art("porta_simples") },
  },
  {
    key: "porta_fazenda",
    name: "Porta de fazenda",
    kind: "door",
    unlockLevel: 5,
    price: { currency: "coins", amount: 900 },
    decorScore: 6,
    visual: { color: 0x9db58a, frame: 0xa8713f, edge: 0x7c9469, mat: 0x7f9a6b, sprite: art("porta_fazenda") },
  },
  {
    key: "porta_vermelha",
    name: "Porta vermelha com latão",
    kind: "door",
    unlockLevel: 11,
    price: { currency: "coins", amount: 2_500 },
    decorScore: 10,
    visual: { color: 0xcc4f32, frame: 0x7a4524, edge: 0x8f3a24, mat: 0x4f8f7a, sprite: art("porta_vermelha") },
  },
  {
    key: "porta_retro",
    name: "Porta retrô",
    kind: "door",
    unlockLevel: 14,
    price: { currency: "coins", amount: 5_000 },
    decorScore: 14,
    visual: { color: 0x5cc4b8, frame: 0x8d99a3, edge: 0x3d938a, mat: 0xd9604c, sprite: art("porta_retro") },
  },
  {
    key: "porta_vitral",
    name: "Porta de vitral",
    kind: "door",
    unlockLevel: 17,
    price: { currency: "coins", amount: 10_000 },
    decorScore: 18,
    visual: { color: 0x6b4128, frame: 0x4a2b19, edge: 0x4a2b19, mat: 0x9b3b3b, sprite: art("porta_vitral") },
  },
  {
    key: "porta_entalhada",
    name: "Porta entalhada",
    kind: "door",
    unlockLevel: 27,
    price: { currency: "coins", amount: 35_000 },
    decorScore: 21,
    visual: { color: 0x8a3d28, frame: 0x6b2c1c, edge: 0x5a2417, mat: 0x4f7a4a, sprite: art("porta_entalhada") },
  },
  {
    key: "porta_dourada",
    name: "Porta de gala",
    kind: "door",
    unlockLevel: 22,
    price: { currency: "premium", amount: 20 },
    decorScore: 25,
    visual: { color: 0x27365f, frame: 0x1b2747, edge: 0xb98a2c, mat: 0x27365f, sprite: art("porta_dourada") },
  },
];
