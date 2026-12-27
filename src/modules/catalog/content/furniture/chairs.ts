import type { Furniture } from "../../types";
import { otherColors } from "../colors";

export const CHAIRS: readonly Furniture[] = [
  {
    key: "cadeira_madeira",
    name: "Cadeira de madeira",
    kind: "chair",
    line: "caseira",
    unlockLevel: 1,
    price: { currency: "coins", amount: 250 },
    size: { width: 1, depth: 1 },
    color: { modelKey: "cadeira_madeira", name: "Madeira", swatch: 0xf0b277 },
    visual: {
      color: 0xb07d48,
      height: 44,
      sprite: { front: "/sprites/furniture/cadeira_madeira_frente.webp", back: "/sprites/furniture/cadeira_madeira_costas.webp" },
    },
  },
  {
    key: "cadeira_moderna",
    name: "Cadeira de plástico",
    kind: "chair",
    line: "moderna",
    unlockLevel: 4,
    price: { currency: "coins", amount: 450 },
    size: { width: 1, depth: 1 },
    color: { modelKey: "cadeira_moderna", name: "Branco", swatch: 0xf1eee7 },
    visual: {
      color: 0xf1eee7,
      height: 44,
      sprite: { front: "/sprites/furniture/cadeira_moderna_frente.webp", back: "/sprites/furniture/cadeira_moderna_costas.webp" },
    },
  },
  {
    key: "cadeira_fazenda",
    name: "Cadeira de fazenda",
    kind: "chair",
    line: "caseira",
    unlockLevel: 7,
    price: { currency: "coins", amount: 800 },
    size: { width: 1, depth: 1 },
    visual: {
      color: 0xa9c0a0,
      height: 44,
      sprite: { front: "/sprites/furniture/cadeira_fazenda_frente.webp", back: "/sprites/furniture/cadeira_fazenda_costas.webp" },
    },
  },
  {
    key: "cadeira_estofada",
    name: "Cadeira estofada",
    kind: "chair",
    line: "bistro",
    unlockLevel: 10,
    price: { currency: "coins", amount: 1_100 },
    size: { width: 1, depth: 1 },
    color: { modelKey: "cadeira_estofada", name: "Vermelho", swatch: 0x9b1b2e },
    visual: {
      color: 0x9b2c2c,
      height: 44,
      sprite: { front: "/sprites/furniture/cadeira_estofada_frente.webp", back: "/sprites/furniture/cadeira_estofada_costas.webp" },
    },
  },
  {
    key: "cadeira_retro",
    name: "Cadeira cromada",
    kind: "chair",
    line: "retro",
    unlockLevel: 12,
    price: { currency: "coins", amount: 1_800 },
    size: { width: 1, depth: 1 },
    visual: {
      color: 0x60c1b9,
      height: 44,
      sprite: { front: "/sprites/furniture/cadeira_retro_frente.webp", back: "/sprites/furniture/cadeira_retro_costas.webp" },
    },
  },
  {
    key: "cadeira_industrial",
    name: "Cadeira de ferro",
    kind: "chair",
    line: "industrial",
    unlockLevel: 15,
    price: { currency: "coins", amount: 2_000 },
    size: { width: 1, depth: 1 },
    visual: {
      color: 0xa76a3f,
      height: 44,
      sprite: { front: "/sprites/furniture/cadeira_industrial_frente.webp", back: "/sprites/furniture/cadeira_industrial_costas.webp" },
    },
  },
  {
    key: "cadeira_indiana",
    name: "Cadeira de almofada bordada",
    kind: "chair",
    line: "indiana",
    unlockLevel: 18,
    price: { currency: "coins", amount: 3_500 },
    size: { width: 1, depth: 1 },
    visual: {
      color: 0xbb2257,
      height: 44,
      sprite: { front: "/sprites/furniture/cadeira_indiana_frente.webp", back: "/sprites/furniture/cadeira_indiana_costas.webp" },
    },
  },
  {
    key: "cadeira_gala",
    name: "Cadeira de gala",
    kind: "chair",
    line: "gala",
    unlockLevel: 24,
    price: { currency: "coins", amount: 4_000 },
    size: { width: 1, depth: 1 },
    visual: {
      color: 0x293661,
      height: 44,
      sprite: { front: "/sprites/furniture/cadeira_gala_frente.webp", back: "/sprites/furniture/cadeira_gala_costas.webp" },
    },
  },
  {
    key: "cadeira_jardim",
    name: "Cadeira de vime",
    kind: "chair",
    line: "jardim",
    unlockLevel: 29,
    price: { currency: "coins", amount: 5_000 },
    size: { width: 1, depth: 1 },
    visual: {
      color: 0x7ba065,
      height: 44,
      sprite: { front: "/sprites/furniture/cadeira_jardim_frente.webp", back: "/sprites/furniture/cadeira_jardim_costas.webp" },
    },
  },
  {
    key: "cadeira_classica",
    name: "Cadeira de medalhão",
    kind: "chair",
    line: "classica",
    unlockLevel: 38,
    price: { currency: "coins", amount: 8_000 },
    size: { width: 1, depth: 1 },
    visual: {
      color: 0x8e1730,
      height: 44,
      sprite: { front: "/sprites/furniture/cadeira_classica_frente.webp", back: "/sprites/furniture/cadeira_classica_costas.webp" },
    },
  },
];

const inColor = (piece: string, key: string, name: string, swatch: number) => ({
  key,
  name,
  swatch,
  visual: {
    color: swatch,
    height: 44,
    sprite: { front: `/sprites/furniture/${piece}_frente_${key}.webp`, back: `/sprites/furniture/${piece}_costas_${key}.webp` },
  },
});

/** Art by art/recolor.mjs. */
const CHAIR_COLORS: Readonly<Record<string, ReturnType<typeof inColor>[]>> = {
  cadeira_madeira: [
    inColor("cadeira_madeira", "branco", "Branco", 0xe8e3d8),
    inColor("cadeira_madeira", "azul", "Azul", 0x9cc2e4),
    inColor("cadeira_madeira", "verde", "Verde", 0xa1c9a9),
    inColor("cadeira_madeira", "amarelo", "Amarelo", 0xf5cf6b),
  ],
  cadeira_moderna: [
    inColor("cadeira_moderna", "salvia", "Sálvia", 0xa9c0a4),
    inColor("cadeira_moderna", "mostarda", "Mostarda", 0xe0b456),
    inColor("cadeira_moderna", "terracota", "Terracota", 0xc98063),
  ],
  cadeira_estofada: [
    inColor("cadeira_estofada", "azul", "Azul", 0x3063a5),
    inColor("cadeira_estofada", "verde", "Verde", 0x2f7d50),
    inColor("cadeira_estofada", "mostarda", "Mostarda", 0xd6a03f),
    inColor("cadeira_estofada", "rosa", "Rosa", 0xd4849f),
  ],
};

export const COLORED_CHAIRS: readonly Furniture[] = CHAIRS.flatMap((chair) => otherColors(chair, CHAIR_COLORS[chair.key] ?? []));
