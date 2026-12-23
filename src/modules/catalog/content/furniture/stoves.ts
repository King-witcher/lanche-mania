import type { Furniture, StoveLevel, StyleLineKey } from "../../types";
import { STOVE_LEVELS } from "../stove-levels";

/**
 * A stove the shop sells at level 1 and the player improves in place. Every model
 * cooks alike at the same level: the style is free, only the level is power.
 */
type StoveModel = {
  key: string;
  name: string;
  /** null: its look is its own, and matches no collection. */
  line: StyleLineKey | null;
  /** Level that puts it on sale. */
  unlockLevel: number;
  /** Coins put into it to have each level, all in all: the first one is what the shop asks. */
  invested: Record<StoveLevel, number>;
  decorScore: Record<StoveLevel, number>;
  color: number;
  /** Top of the cooking surface; the back panel of level 3 stands behind it. */
  height: Record<StoveLevel, number>;
};

const MODELS: readonly StoveModel[] = [
  {
    key: "fogao_simples",
    name: "Fogão simples",
    line: null,
    unlockLevel: 5,
    invested: { 1: 200, 2: 2_700, 3: 14_700 },
    decorScore: { 1: 0, 2: 3, 3: 5 },
    color: 0x9aa5b1,
    height: { 1: 34, 2: 40, 3: 40 },
  },
  {
    key: "fogao_industrial",
    name: "Fogão industrial",
    line: "industrial",
    unlockLevel: 9,
    invested: { 1: 450, 2: 3_400, 3: 15_400 },
    decorScore: { 1: 2, 2: 5, 3: 7 },
    color: 0x3f424b,
    height: { 1: 36, 2: 40, 3: 40 },
  },
  {
    key: "fogao_retro",
    name: "Fogão retrô",
    line: "retro",
    unlockLevel: 14,
    invested: { 1: 900, 2: 4_300, 3: 16_300 },
    decorScore: { 1: 3, 2: 6, 3: 8 },
    color: 0x5cc4b8,
    height: { 1: 36, 2: 43, 3: 40 },
  },
  {
    key: "fogao_tandoor",
    name: "Forno tandoor",
    line: "indiana",
    unlockLevel: 23,
    invested: { 1: 1_500, 2: 5_500, 3: 17_500 },
    decorScore: { 1: 4, 2: 7, 3: 9 },
    color: 0xca5834,
    height: { 1: 36, 2: 41, 3: 40 },
  },
  {
    key: "fogao_esmaltado",
    name: "Fogão esmaltado",
    line: null,
    unlockLevel: 23,
    invested: { 1: 10_000, 2: 22_500, 3: 34_500 },
    decorScore: { 1: 5, 2: 8, 3: 10 },
    color: 0x2f6b4f,
    height: { 1: 36, 2: 43, 3: 40 },
  },
  {
    key: "fogao_gala",
    name: "Fogão de gala",
    line: "gala",
    unlockLevel: 26,
    invested: { 1: 12_500, 2: 27_500, 3: 39_500 },
    decorScore: { 1: 6, 2: 9, 3: 12 },
    color: 0x27365f,
    height: { 1: 36, 2: 43, 3: 40 },
  },
];

/** Persisted, like every key: level 1 keeps the key of the model. */
const keyAt = ({ key }: StoveModel, level: StoveLevel) => (level === 1 ? key : `${key}_${level}`);

const stoveAt =
  (level: StoveLevel) =>
  (model: StoveModel): Furniture => ({
    key: keyAt(model, level),
    name: level === 1 ? model.name : `${model.name} nível ${level}`,
    kind: "stove",
    line: model.line,
    unlockLevel: Math.max(model.unlockLevel, STOVE_LEVELS[level].unlockLevel),
    price: { currency: "coins", amount: model.invested[level] },
    size: { width: 1, depth: 1 },
    decorScore: model.decorScore[level],
    stove: { level, modelKey: model.key },
    visual: {
      color: model.color,
      height: model.height[level],
      sprite: { front: `/sprites/furniture/${model.key}_${level}.png` },
    },
  });

export const STOVES: readonly Furniture[] = MODELS.map(stoveAt(1));

/** Never on sale: a stove gets here by being improved. Their price is everything put into them, so selling refunds half of it all. */
export const UPGRADED_STOVES: readonly Furniture[] = [...MODELS.map(stoveAt(2)), ...MODELS.map(stoveAt(3))];
